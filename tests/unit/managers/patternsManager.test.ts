import { expect } from 'chai';
import { rose, tulip } from '../../consts.js';
import { unpack } from '../../../src/compression/gzip.js';
import { PatternsManager } from '../../../src/managers/patternsManager.js';
import { PatternsRepositoryMock } from '../../mocks/patternsRepositoryMock.js';

describe('PatternsManager', () => {
    let repository: PatternsRepositoryMock;
    let manager: PatternsManager;

    beforeEach(() => {
        repository = new PatternsRepositoryMock();
        manager = new PatternsManager(repository);
    });

    async function open(id: string, clientId: string): Promise<unknown> {
        const body = await manager.get(id, clientId);
        return body && unpack(body);
    }

    it('stores the needle paths compressed and the rest as fields', async () => {
        const id = await manager.create('user-1', rose);

        const stored = await repository.get(id, 'user-1');
        const { version, name, fabric, threads } = rose;
        const paths = stored && await unpack(stored.paths);
        expect(stored).to.include({ version, name });
        expect(stored?.fabric).to.deep.equal(fabric);
        expect(stored?.threads).to.deep.equal(threads);
        expect(paths).to.deep.equal(rose.pattern);
    });

    it('puts the pattern back together as it was saved', async () => {
        const id = await manager.create('user-1', rose);

        expect(await open(id, 'user-1')).to.deep.equal(rose);
    });

    it('leaves out what is not part of a pattern', async () => {
        const withExtra = { ...rose, extra: 'ignored' };

        const id = await manager.create('user-1', withExtra);

        expect(await open(id, 'user-1')).to.deep.equal(rose);
    });

    it('renames a pattern without touching its needle paths', async () => {
        const id = await manager.create('user-1', rose);
        const before = await repository.get(id, 'user-1');

        const renamed = await manager.rename(id, 'user-1', 'tulip');

        const after = await repository.get(id, 'user-1');
        expect(renamed).to.equal(true);
        expect(after?.paths).to.equal(before?.paths);
        expect(await open(id, 'user-1')).to.deep.equal(tulip);
    });

    it('keeps the patterns of each client to themselves', async () => {
        const id = await manager.create('user-1', rose);

        const read = await manager.get(id, 'user-2');
        const renamed = await manager.rename(id, 'user-2', 'tulip');
        const replaced = await manager.replace(id, 'user-2', tulip);
        const deleted = await manager.delete(id, 'user-2');

        expect(read).to.equal(undefined);
        expect([renamed, replaced, deleted]).to.deep.equal([false, false, false]);
        expect(await open(id, 'user-1')).to.deep.equal(rose);
    });
});
