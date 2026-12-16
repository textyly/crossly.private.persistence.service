import { expect } from 'chai';
import { databaseConfig } from './consts.js';
import { MongoDatabase } from '../../../src/db/mongoDatabase.js';
import { MongoNetworkError, MongoServerError } from 'mongodb';
import { StorageUnavailable } from '../../../src/errors/storageUnavailable.js';

describe('MongoDatabase failures', () => {
    const database = new MongoDatabase(databaseConfig);

    async function failureOf(error: Error): Promise<unknown> {
        const fail = () => Promise.reject(error);
        return database.run(fail).catch((failure: unknown) => failure);
    }

    it('reports a lost connection as unavailable', async () => {
        const failure = await failureOf(new MongoNetworkError('connection refused'));

        expect(failure).to.be.instanceOf(StorageUnavailable);
    });

    it('reports a server that is shutting down as unavailable', async () => {
        const shutdown = new MongoServerError({ code: 91 });

        const failure = await failureOf(shutdown);

        expect(failure).to.be.instanceOf(StorageUnavailable);
    });

    it('passes on what the database refused', async () => {
        const refused = new MongoServerError({ code: 121 });

        const failure = await failureOf(refused);

        expect(failure).to.equal(refused);
    });
});
