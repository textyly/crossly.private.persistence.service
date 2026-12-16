export const hiddenSecret = '***';

export const portRange = { min: 1, max: 65535 };

export const timeoutMsRange = { min: 1, max: 600000 };

export const settingNames = [
    'PORT',
    'DATABASE_URL',
    'DATABASE_CONNECT_TIMEOUT_MS',
    'DATABASE_QUERY_TIMEOUT_MS',
    'AUTH_URL',
    'AUTH_TIMEOUT_MS',
] as const;
