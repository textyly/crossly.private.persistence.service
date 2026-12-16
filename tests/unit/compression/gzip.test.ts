import { expect } from 'chai';
import { rose } from '../../consts.js';
import { pack, unpack } from '../../../src/compression/gzip.js';

describe('gzip', () => {
    it('unpacks what it packed', async () => {
        const packed = await pack(rose);

        const unpacked = await unpack(packed);

        expect(unpacked).to.deep.equal(rose);
    });

    it('refuses bytes that are not gzip', async () => {
        const plain = Buffer.from('{}');

        const failure = await unpack(plain).catch((error: unknown) => error);

        expect(failure).to.be.instanceOf(Error);
    });
});
