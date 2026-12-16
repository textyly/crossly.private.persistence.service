export const temporaryFolderPrefix = 'migrations-';

export const removeFolder = { recursive: true, force: true };

export const unreachableDatabaseUrl = 'mongodb://127.0.0.1:1/missing';

export const databaseTimeouts = { connectTimeoutMs: 5000, queryTimeoutMs: 10000 };

export const shortTimeouts = { connectTimeoutMs: 500, queryTimeoutMs: 500 };

export const clockStepMs = 5;

export const missingDatabaseUrl =
    'TEST_DATABASE_URL is not set. Point it at a MongoDB server whose user may create databases, '
    + 'as .env.test does for npm run test:integration';
