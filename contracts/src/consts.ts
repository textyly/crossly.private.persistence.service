export const dataModelVersion = '0.0.0.1';

export const reasons = {
    object: 'must be an object',
    list: 'must be a list',
    text: 'must be a text with at least one character',
    positive: 'must be a whole number greater than 0',
    index: 'must be a whole number that is 0 or more',
    coordinate: 'must be a number that is 0 or more',
    lengths: 'must have as many values in indexesX as in indexesY',
    version: `must be ${dataModelVersion}`,
};
