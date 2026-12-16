export const supportedVersion = '0.0.0.1';

export const validationErrors = {
    notGzip: { error: 'the body must be a gzip-compressed JSON pattern' },
    invalidPattern: { error: 'the pattern is not valid' },
    unsupportedVersion: { error: `the pattern version must be ${supportedVersion}` },
    invalidName: { error: 'name must be a non-empty text' },
};
