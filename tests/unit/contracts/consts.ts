import type { CrosslyDataModel } from '@textyly/crossly-private-persistence-contracts';

export const model: CrosslyDataModel = {
    version: '0.0.0.1',
    name: 'test',
    fabric: { name: 'Aida 14', columns: 20, rows: 10, color: '#f2f2f2', dots: { color: '#d1d1d1' }, threads: { color: '#e5e5e5' } },
    threads: [{ name: 'DMC 321', color: '#111e6a', width: 10 }],
    pattern: [{ threadIndex: 0, needlePath: { indexesX: [0, 2, 2, 0], indexesY: [0, 2, 0, 2] } }],
};

export const largestPoints = 1000000;

export const timeLimitMs = 1000;

export const specExample: CrosslyDataModel = {
    version: '0.0.0.1',
    name: 'Simple Cross Stitch',
    fabric: { name: 'Aida 14', columns: 10, rows: 10, color: '#fff8dc', dots: { color: '#9fa19f' }, threads: { color: '#d2d4d2' } },
    threads: [
        { name: 'DMC 321', color: '#C00000', width: 14 },
        { name: 'DMC 310', color: '#000000', width: 12 },
    ],
    pattern: [
        { threadIndex: 0, needlePath: { indexesX: [2, 4, 4, 2], indexesY: [2, 4, 2, 2] } },
        { threadIndex: 1, needlePath: { indexesX: [6, 4, 6, 2], indexesY: [2, 4, 4, 2] } },
    ],
};
