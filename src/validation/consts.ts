import { dataModelVersion } from '@textyly/crossly-private-persistence-contracts';

export const versionPath = 'version';

export const validationErrors = {
    notGzip: { error: 'the body must be a gzip-compressed JSON pattern' },
    invalidPattern: { error: 'the pattern is not valid' },
    unsupportedVersion: { error: `the pattern version must be ${dataModelVersion}` },
    invalidName: { error: 'name must be a non-empty text' },
};
