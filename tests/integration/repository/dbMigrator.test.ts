import { expect } from 'chai';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as consts from './consts.js';
import * as commands from './commands.js';
import { MongoClient, type Db } from 'mongodb';
import type { TestDatabase } from './types.js';
import { createTestDatabase } from './testDatabase.js';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import * as dbConsts from '../../../src/db/consts.js';
import { DbMigrator } from '../../../src/db/dbMigrator.js';
import { MigrationFiles } from '../../../src/db/migrationFiles.js';
import type { AppliedMigration, MigrationLock } from '../../../src/db/types.js';

describe('DbMigrator', () => {
    let testDatabase: TestDatabase;
    let client: MongoClient;
    let db: Db;
    let directory: string;

    async function migration(name: string, content: string): Promise<void> {
        const path = join(directory, name);
        await writeFile(path, content);
    }

    function migrate(): Promise<string[]> {
        const files = new MigrationFiles(directory);
        const migrator = new DbMigrator(db, files);

        return migrator.runMigrations();
    }

    async function ledger(): Promise<string[]> {
        const applied = db.collection<AppliedMigration>(dbConsts.ledgerCollection);
        const recorded = await applied.find().sort({ _id: 1 }).toArray();

        return recorded.map((entry) => entry._id);
    }

    async function steps(): Promise<unknown[]> {
        const inserted = await db.collection('steps').find().sort({ _id: 1 }).toArray();
        return inserted.map((step) => step.name);
    }

    function locks() {
        return db.collection<MigrationLock>(dbConsts.lockCollection);
    }

    beforeEach(async () => {
        testDatabase = await createTestDatabase();
        client = new MongoClient(testDatabase.url);
        db = client.db();
        const temporary = tmpdir();
        const prefix = join(temporary, consts.temporaryFolderPrefix);
        directory = await mkdtemp(prefix);
    });

    afterEach(async () => {
        await client.close();
        await testDatabase.drop();
        await rm(directory, consts.removeFolder);
    });

    it('applies the files in name order and records each one', async () => {
        await migration('0010-tenth.json', commands.insertStep('tenth'));
        await migration('0002-second.json', commands.insertStep('second'));
        await migration('0001-first.json', commands.insertStep('first'));
        await migration('notes.txt', 'not a migration');

        const applied = await migrate();

        const expectedFiles = ['0001-first.json', '0002-second.json', '0010-tenth.json'];
        const expectedSteps = ['first', 'second', 'tenth'];
        expect(applied).to.deep.equal(expectedFiles);
        expect(await ledger()).to.deep.equal(expectedFiles);
        expect(await steps()).to.deep.equal(expectedSteps);
    });

    it('applies nothing on a second run', async () => {
        await migration('0001-first.json', commands.insertStep('first'));
        await migrate();

        const applied = await migrate();

        expect(applied).to.deep.equal([]);
        expect(await steps()).to.deep.equal(['first']);
    });

    it('applies each migration exactly once when five instances start at the same time', async () => {
        await migration('0001-first.json', commands.insertStep('first'));
        await migration('0002-second.json', commands.insertStep('second'));
        const instances = [1, 2, 3, 4, 5];

        const results = await Promise.all(instances.map(() => migrate()));

        const applied = results.flat().sort();
        expect(applied).to.deep.equal(['0001-first.json', '0002-second.json']);
        expect(await steps()).to.deep.equal(['first', 'second']);
    });

    it('records nothing for a migration that fails, and releases the lock', async () => {
        await migration('0001-first.json', commands.insertStep('first'));
        await migration('0002-broken.json', commands.failingAfterAnIndex);

        const failure = await migrate().catch((error: unknown) => error);

        expect(failure).to.be.instanceOf(Error);
        expect(await ledger()).to.deep.equal(['0001-first.json']);
        expect(await locks().countDocuments()).to.equal(0);
    });

    it('after a failure is fixed, applies only what is missing', async () => {
        await migration('0001-first.json', commands.insertStep('first'));
        await migration('0002-broken.json', commands.failingAfterAnIndex);
        await migrate().catch(() => undefined);
        await migration('0002-broken.json', commands.insertStep('second'));

        const applied = await migrate();

        expect(applied).to.deep.equal(['0002-broken.json']);
        expect(await steps()).to.deep.equal(['first', 'second']);
    });

    it('takes over a lock left by an instance that crashed', async () => {
        await migration('0001-first.json', commands.insertStep('first'));
        const expiresAt = new Date(Date.now() - 1000);
        const abandoned = { _id: dbConsts.migrationLockId, holder: 'crashed', expiresAt };
        await locks().insertOne(abandoned);

        const applied = await migrate();

        expect(applied).to.deep.equal(['0001-first.json']);
    });
});
