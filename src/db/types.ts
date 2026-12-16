import type { Db } from 'mongodb';

export type DbConfig = {
    url: string;
    connectTimeoutMs: number;
    queryTimeoutMs: number;
};

export type AppliedMigration = {
    _id: string;
    appliedAt: Date;
};

export type MigrationLock = {
    _id: string;
    holder: string;
    expiresAt: Date;
};

export interface IDatabase {
    connect(): Promise<void>;
    runMigrations(): Promise<void>;
    run<Result>(work: (db: Db) => Promise<Result>): Promise<Result>;
    disconnect(): Promise<void>;
}
