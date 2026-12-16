import type { Config } from '../../../src/config/types.js';

export const envExamplePath = '.env.example';

export const configEnvPath = 'deploy/config.env';

export const sampleConfig: Config = {
    server: { port: 8080 },
    db: {
        url: 'mongodb://app:pw@db:27017/patterns',
        connectTimeoutMs: 5000,
        queryTimeoutMs: 5000,
    },
    auth: {
        url: 'http://auth:8080',
        timeoutMs: 2000,
    },
};

export const librarySettingPrefix = 'OTEL_';
