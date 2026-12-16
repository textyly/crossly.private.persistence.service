import * as consts from './consts.js';
import { randomUUID } from 'node:crypto';
import { setTimeout } from 'node:timers/promises';
import type { MigrationFiles } from './migrationFiles.js';
import type { AppliedMigration, MigrationLock } from './types.js';
import { MongoServerError, type Db, type Document } from 'mongodb';

export class DbMigrator {
    private readonly holder = randomUUID();

    public constructor(
        private readonly db: Db,
        private readonly files: MigrationFiles,
    ) {}

    public async runMigrations(): Promise<string[]> {
        await this.lockDb();
        try {
            return await this.applyPendingMigrations();
        } finally {
            await this.unlockDb();
        }
    }

    private async lockDb(): Promise<void> {
        while (!await this.tryLockDb()) {
            await setTimeout(consts.lockRetryMs);
        }
    }

    private async tryLockDb(): Promise<boolean> {
        const locks = this.db.collection<MigrationLock>(consts.lockCollection);
        const now = new Date();
        const expiresAt = new Date(now.getTime() + consts.lockLeaseMs);
        const free = { _id: consts.migrationLockId, expiresAt: { $lt: now } };
        const taken = { $set: { holder: this.holder, expiresAt } };
        const options = { upsert: true };
        try {
            await locks.updateOne(free, taken, options);
            return true;
        } catch (error) {
            if (error instanceof MongoServerError && error.code === consts.duplicateKeyCode) {
                return false;
            }
            throw error;
        }
    }

    private async unlockDb(): Promise<void> {
        const locks = this.db.collection<MigrationLock>(consts.lockCollection);
        const own = { _id: consts.migrationLockId, holder: this.holder };
        await locks.deleteOne(own);
    }

    private async applyPendingMigrations(): Promise<string[]> {
        const pending = await this.findPendingMigrations();
        for (const file of pending) {
            await this.applyMigration(file);
        }

        return pending;
    }

    private async findPendingMigrations(): Promise<string[]> {
        const ledger = this.db.collection<AppliedMigration>(consts.ledgerCollection);
        const recorded = await ledger.find().toArray();
        const names = recorded.map((migration) => migration._id);
        const applied = new Set(names);

        const available = await this.files.list();
        return available.filter((file) => !applied.has(file));
    }

    private async applyMigration(file: string): Promise<void> {
        const text = await this.files.read(file);
        const commands = JSON.parse(text) as Document[];
        for (const command of commands) {
            await this.db.command(command);
        }

        const ledger = this.db.collection<AppliedMigration>(consts.ledgerCollection);
        const applied = { _id: file };
        const firstTime = { $setOnInsert: { appliedAt: new Date() } };
        const options = { upsert: true };
        await ledger.updateOne(applied, firstTime, options);
    }
}
