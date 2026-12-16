import { join } from 'node:path';
import * as consts from './consts.js';
import { DbMigrator } from './dbMigrator.js';
import { MigrationFiles } from './migrationFiles.js';
import type { DbConfig, IDatabase } from './types.js';
import { StorageUnavailable } from '../errors/storageUnavailable.js';
import { MongoClient, MongoError, MongoServerError, type Db } from 'mongodb';

export class MongoDatabase implements IDatabase {
    private readonly client: MongoClient;

    public constructor(private readonly config: DbConfig) {
        const options = {
            connectTimeoutMS: config.connectTimeoutMs,
            serverSelectionTimeoutMS: config.connectTimeoutMs,
            timeoutMS: config.queryTimeoutMs,
        };
        this.client = new MongoClient(config.url, options);
    }

    public async connect(): Promise<void> {
        console.log(`connecting to database...`);

        await this.client.connect();
    }

    public async runMigrations(): Promise<void> {
        console.log(`applying migrations to database...`);

        const root = process.cwd();
        const folder = join(root, consts.migrationsFolder);
        const files = new MigrationFiles(folder);
        const client = await this.openMigrationConnection();
        try {
            const db = client.db();
            const migrator = new DbMigrator(db, files);
            const applied = await migrator.runMigrations();
            for (const name of applied) {
                console.log(`applied migration ${name}`);
            }
        } finally {
            await client.close();
        }

        console.log(`all migrations have been applied to database`);
    }

    public async run<Result>(work: (db: Db) => Promise<Result>): Promise<Result> {
        try {
            const db = this.client.db();
            return await work(db);
        } catch (error) {
            throw this.describe(error);
        }
    }

    public async disconnect(): Promise<void> {
        console.log('closing db connections...');
        await this.client.close();
    }

    private async openMigrationConnection(): Promise<MongoClient> {
        const options = {
            connectTimeoutMS: this.config.connectTimeoutMs,
            serverSelectionTimeoutMS: this.config.connectTimeoutMs,
        };
        const client = new MongoClient(this.config.url, options);
        await client.connect();

        return client;
    }

    private describe(error: unknown): unknown {
        return this.isUnavailable(error) ? new StorageUnavailable(error) : error;
    }

    private isUnavailable(error: unknown): boolean {
        if (!(error instanceof MongoError)) {
            return false;
        }
        if (!(error instanceof MongoServerError)) {
            return true;
        }

        return consts.unavailableCodes.includes(Number(error.code));
    }
}
