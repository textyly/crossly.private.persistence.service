import type { DbConfig } from '../db/types.js';
import type { ServerConfig } from '../types.js';
import type { AuthConfig } from '../auth/types.js';
import type { Config, Environment, Range } from './types.js';
import { portRange, settingNames, timeoutMsRange } from './consts.js';

export function loadConfig(env: Environment): Config {
    const missing = settingNames.filter((name) => !env[name]);
    if (missing.length > 0) {
        const names = missing.join(', ');
        const message = `Missing environment variables: ${names}. They are listed in .env.example`;
        throw new Error(message);
    }

    const db: DbConfig = {
        url: env.DATABASE_URL as string,
        connectTimeoutMs: wholeNumber(env, 'DATABASE_CONNECT_TIMEOUT_MS', timeoutMsRange),
        queryTimeoutMs: wholeNumber(env, 'DATABASE_QUERY_TIMEOUT_MS', timeoutMsRange),
    };
    const auth: AuthConfig = {
        url: env.AUTH_URL as string,
        timeoutMs: wholeNumber(env, 'AUTH_TIMEOUT_MS', timeoutMsRange),
    };
    const server: ServerConfig = {
        port: wholeNumber(env, 'PORT', portRange),
    };
    const config: Config = { server, db, auth };

    return config;
}

function wholeNumber(env: Environment, name: string, range: Range): number {
    const value = Number(env[name]);
    if (!Number.isInteger(value) || value < range.min || value > range.max) {
        const expected = `a whole number from ${range.min} to ${range.max}`;
        const message = `${name} must be ${expected}, got "${env[name]}"`;
        throw new Error(message);
    }

    return value;
}
