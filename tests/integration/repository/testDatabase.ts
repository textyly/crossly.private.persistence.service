import { MongoClient } from 'mongodb';
import { randomUUID } from 'node:crypto';
import type { TestDatabase } from './types.js';
import { missingDatabaseUrl } from './consts.js';

export async function createTestDatabase(): Promise<TestDatabase> {
    const id = randomUUID().replace(/-/g, '');
    const name = `test_${id}`;
    const url = new URL(serverUrl());
    url.pathname = `/${name}`;

    return {
        url: url.toString(),
        drop: () => dropDatabase(name),
    };
}

function serverUrl(): string {
    const url = process.env.TEST_DATABASE_URL;
    if (!url) {
        throw new Error(missingDatabaseUrl);
    }

    return url;
}

async function dropDatabase(name: string): Promise<void> {
    const client = new MongoClient(serverUrl());
    await client.connect();
    try {
        await client.db(name).dropDatabase();
    } finally {
        await client.close();
    }
}
