import { expect } from 'chai';
import * as consts from './consts.js';
import type { TestDatabase } from './types.js';
import { createTestDatabase } from './testDatabase.js';
import { ledgerCollection } from '../../../src/db/consts.js';
import { MongoDatabase } from '../../../src/db/mongoDatabase.js';
import { StorageUnavailable } from '../../../src/errors/storageUnavailable.js';

describe('MongoDatabase', () => {
    let testDatabase: TestDatabase;
    let database: MongoDatabase;

    function applied(): Promise<number> {
        return database.run((db) => db.collection(ledgerCollection).countDocuments());
    }

    beforeEach(async () => {
        testDatabase = await createTestDatabase();
        const config = { url: testDatabase.url, ...consts.databaseTimeouts };
        database = new MongoDatabase(config);
    });

    afterEach(async () => {
        await database.disconnect();
        await testDatabase.drop();
    });

    it('applies the migrations once connected', async () => {
        await database.connect();
        await database.runMigrations();

        expect(await applied()).to.be.greaterThan(0);
    });

    it('does not limit how long migrations may take', async () => {
        const url = testDatabase.url;
        const config = { url, ...consts.databaseTimeouts, queryTimeoutMs: 1 };
        const hurried = new MongoDatabase(config);

        await hurried.runMigrations();

        await hurried.disconnect();
        expect(await applied()).to.be.greaterThan(0);
    });

    it('fails to connect when the database cannot be reached', async () => {
        const url = consts.unreachableDatabaseUrl;
        const config = { url, ...consts.shortTimeouts };
        const unreachable = new MongoDatabase(config);

        const failure = await unreachable.connect().catch((error: unknown) => error);
        await unreachable.disconnect();

        expect(failure).to.be.instanceOf(Error);
    });

    it('reports a database that cannot be reached as unavailable', async () => {
        const url = consts.unreachableDatabaseUrl;
        const config = { url, ...consts.shortTimeouts };
        const unreachable = new MongoDatabase(config);

        const failure = await unreachable.run((db) => db.collection('any').findOne()).catch((error: unknown) => error);
        await unreachable.disconnect();

        expect(failure).to.be.instanceOf(StorageUnavailable);
    });
});
