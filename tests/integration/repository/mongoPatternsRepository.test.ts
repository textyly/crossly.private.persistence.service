import { expect } from 'chai';
import * as consts from './consts.js';
import { rose } from '../../consts.js';
import type { TestDatabase } from './types.js';
import { setTimeout } from 'node:timers/promises';
import { createTestDatabase } from './testDatabase.js';
import type { Pattern } from '../../../src/repository/types.js';
import { MongoDatabase } from '../../../src/db/mongoDatabase.js';
import { MongoPatternsRepository } from '../../../src/repository/mongoPatternsRepository.js';

const { version, name, fabric, threads } = rose;

const stored: Pattern = { version, name, fabric, threads, paths: Buffer.from('paths') };

describe('MongoPatternsRepository', () => {
    let testDatabase: TestDatabase;
    let database: MongoDatabase;
    let repository: MongoPatternsRepository;

    beforeEach(async () => {
        testDatabase = await createTestDatabase();
        const config = { url: testDatabase.url, ...consts.databaseTimeouts };
        database = new MongoDatabase(config);
        await database.runMigrations();
        repository = new MongoPatternsRepository(database);
    });

    afterEach(async () => {
        await database.disconnect();
        await testDatabase.drop();
    });

    it('saves a pattern and gives it back as it was', async () => {
        const id = await repository.create('user-1', stored);

        const found = await repository.get(id, 'user-1');

        expect(found).to.deep.equal(stored);
    });

    it('lists the name and size of each pattern of a client, the newest first', async () => {
        const first = await repository.create('user-1', stored);
        await setTimeout(consts.clockStepMs);
        const second = await repository.create('user-1', { ...stored, name: 'tulip' });
        await repository.create('user-2', stored);

        const listed = await repository.list('user-1');

        const ids = listed.map((pattern) => pattern.id);
        expect(ids).to.deep.equal([second, first]);
        expect(listed[0]).to.include({ name: 'tulip', columns: fabric.columns, rows: fabric.rows });
        expect(new Date(listed[0].updatedAt).toISOString()).to.equal(listed[0].updatedAt);
    });

    it('finds the pattern also when nothing in it changes', async () => {
        const id = await repository.create('user-1', stored);

        const replaced = await repository.replace(id, 'user-1', stored);
        const renamed = await repository.rename(id, 'user-1', stored.name);

        expect([replaced, renamed]).to.deep.equal([true, true]);
    });

    it('replaces a pattern, and renames it without touching the rest', async () => {
        const id = await repository.create('user-1', stored);
        const changed = { ...stored, paths: Buffer.from('other paths') };

        await repository.replace(id, 'user-1', changed);
        await repository.rename(id, 'user-1', 'tulip');

        const found = await repository.get(id, 'user-1');
        expect(found).to.deep.equal({ ...changed, name: 'tulip' });
    });

    it('deletes a pattern and reports whether something was removed', async () => {
        const id = await repository.create('user-1', stored);

        const first = await repository.delete(id, 'user-1');
        const second = await repository.delete(id, 'user-1');

        expect([first, second]).to.deep.equal([true, false]);
        expect(await repository.get(id, 'user-1')).to.equal(undefined);
    });

    it('keeps the patterns of each client to themselves', async () => {
        const id = await repository.create('user-1', stored);

        const read = await repository.get(id, 'user-2');
        const replaced = await repository.replace(id, 'user-2', stored);
        const renamed = await repository.rename(id, 'user-2', 'tulip');
        const deleted = await repository.delete(id, 'user-2');

        expect(read).to.equal(undefined);
        expect([replaced, renamed, deleted]).to.deep.equal([false, false, false]);
        expect(await repository.get(id, 'user-1')).to.deep.equal(stored);
    });

    it('finds nothing for an ID that is not an ID', async () => {
        const read = await repository.get('nonsense', 'user-1');
        const deleted = await repository.delete('nonsense', 'user-1');

        expect(read).to.equal(undefined);
        expect(deleted).to.equal(false);
    });

    it('is ready when the database can be reached', async () => {
        expect(await repository.ready()).to.equal(true);
    });
});
