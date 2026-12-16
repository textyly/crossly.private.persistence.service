import type { CrosslyDataModel } from '@textyly/crossly-private-persistence-contracts';

export const rose: CrosslyDataModel = {
    version: '0.0.0.1',
    name: 'rose',
    fabric: { name: 'Aida 14', columns: 120, rows: 80, color: '#F5F5DC', dots: { color: '#d1d1d1' }, threads: { color: '#e5e5e5' } },
    threads: [{ name: 'DMC 321', color: '#FF0000', width: 1 }],
    pattern: [{ threadIndex: 0, needlePath: { indexesX: [4, 5, 4], indexesY: [4, 5, 6] } }],
};

export const tulip: CrosslyDataModel = { ...rose, name: 'tulip' };
