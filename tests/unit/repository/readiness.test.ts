import { expect } from 'chai';
import { ConsoleMock } from '../../mocks/consoleMock.js';
import type { IDatabase } from '../../../src/db/types.js';
import { StorageUnavailable } from '../../../src/errors/storageUnavailable.js';
import { MongoPatternsRepository } from '../../../src/repository/mongoPatternsRepository.js';

describe('MongoPatternsRepository readiness', () => {
    it('says why when the database cannot be used', async () => {
        const failure = new StorageUnavailable(new Error('connection refused'));
        const database = { run: () => Promise.reject(failure) } as unknown as IDatabase;
        const repository = new MongoPatternsRepository(database);
        const written = new ConsoleMock();
        written.start();

        const isReady = await repository.ready();
        written.stop();

        expect(isReady).to.equal(false);
        expect(written.errors).to.deep.equal(['the database is not ready: Error: connection refused']);
    });
});
