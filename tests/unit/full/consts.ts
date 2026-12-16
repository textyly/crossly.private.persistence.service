import { gzipSync } from 'node:zlib';
import { rose } from '../../consts.js';
import { StorageUnavailable } from '../../../src/errors/storageUnavailable.js';

export const patternsPath = '/api/v1/patterns';

export const cookies = {
    userOne: 'crossly_session=session-of-user-1',
    userTwo: 'crossly_session=session-of-user-2',
    unknown: 'crossly_session=not-a-session',
    authDown: 'crossly_session=auth-down',
};

export const refusedUploads = [
    { what: 'nothing', body: Buffer.alloc(0), error: 'the body must be a gzip-compressed JSON pattern' },
    { what: 'bytes that are not gzip', body: Buffer.from('rose'), error: 'the body must be a gzip-compressed JSON pattern' },
    { what: 'gzip that is not JSON', body: gzipSync('{rose'), error: 'the body must be a gzip-compressed JSON pattern' },
    { what: 'JSON that is not a pattern', body: gzipSync('null'), error: 'the pattern is not valid' },
    {
        what: 'a pattern without a fabric',
        body: gzipSync(JSON.stringify({ ...rose, fabric: undefined })),
        error: 'the pattern is not valid',
    },
    {
        what: 'another version',
        body: gzipSync(JSON.stringify({ ...rose, version: '9' })),
        error: 'the pattern version must be 0.0.0.1',
    },
];

export const storageDown = new Error('storage down');

export const databaseGone = new StorageUnavailable(storageDown);
