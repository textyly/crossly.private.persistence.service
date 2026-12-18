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

const notGzip = 'the body must be a gzip-compressed JSON pattern';
const notValid = 'the pattern is not valid';

export const refusedUploads = [
    { what: 'nothing', body: Buffer.alloc(0), answer: { error: notGzip } },
    { what: 'bytes that are not gzip', body: Buffer.from('rose'), answer: { error: notGzip } },
    { what: 'gzip that is not JSON', body: gzipSync('{rose'), answer: { error: notGzip } },
    { what: 'JSON that is not a pattern', body: gzipSync('null'), answer: { error: notValid, problem: 'model must be an object' } },
    {
        what: 'a pattern without a fabric',
        body: gzipSync(JSON.stringify({ ...rose, fabric: undefined })),
        answer: { error: notValid, problem: 'fabric must be an object' },
    },
    {
        what: 'a fabric with a fraction of a column',
        body: gzipSync(JSON.stringify({ ...rose, fabric: { ...rose.fabric, columns: 2.5 } })),
        answer: { error: notValid, problem: 'fabric.columns must be a whole number greater than 0' },
    },
    {
        what: 'a path with a negative Y',
        body: gzipSync(JSON.stringify({ ...rose, pattern: [{ threadIndex: 0, needlePath: { indexesX: [4, 5, 4], indexesY: [4, -5, 6] } }] })),
        answer: { error: notValid, problem: 'pattern[0].needlePath.indexesY[1] must be a number that is 0 or more' },
    },
    {
        what: 'another version',
        body: gzipSync(JSON.stringify({ ...rose, version: '9' })),
        answer: { error: 'the pattern version must be 0.0.0.1' },
    },
    {
        what: 'a pattern with no version',
        body: gzipSync(JSON.stringify({ ...rose, version: undefined })),
        answer: { error: 'the pattern version must be 0.0.0.1' },
    },
];

export const storageDown = new Error('storage down');

export const databaseGone = new StorageUnavailable(storageDown);
