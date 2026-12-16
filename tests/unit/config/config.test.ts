import { expect } from 'chai';
import { parseEnv } from 'node:util';
import { existsSync, readFileSync } from 'node:fs';
import { settingNames } from '../../../src/config/consts.js';
import { loadConfig } from '../../../src/config/loadConfig.js';
import type { Environment } from '../../../src/config/types.js';
import { configEnvPath, envExamplePath, librarySettingPrefix } from './consts.js';

describe('loadConfig', () => {
    const complete = settingsIn(envExamplePath);

    it('reads every setting from the environment', () => {
        const env = { ...complete, DATABASE_QUERY_TIMEOUT_MS: '4000' };

        const config = loadConfig(env);

        const db = {
            url: complete.DATABASE_URL,
            connectTimeoutMs: Number(complete.DATABASE_CONNECT_TIMEOUT_MS),
            queryTimeoutMs: 4000,
        };
        const auth = {
            url: complete.AUTH_URL,
            timeoutMs: Number(complete.AUTH_TIMEOUT_MS),
        };
        const server = { port: Number(complete.PORT) };
        const expected = { server, db, auth };
        expect(config).to.deep.equal(expected);
    });

    it('refuses to start when nothing is set, naming every missing setting', () => {
        const nothing: Environment = {};
        const names = settingNames.join(', ');
        const message = `Missing environment variables: ${names}.`;

        const load = () => loadConfig(nothing);

        expect(load).to.throw(message);
    });

    it('names only what is missing', () => {
        const env = { ...complete, AUTH_URL: undefined };

        const load = () => loadConfig(env);

        expect(load).to.throw('Missing environment variables: AUTH_URL.');
    });

    it('treats an empty value as missing', () => {
        const env = { ...complete, DATABASE_URL: '' };

        const load = () => loadConfig(env);

        expect(load).to.throw('Missing environment variables: DATABASE_URL.');
    });

    it('rejects a port that is not a valid number', () => {
        const notANumber = { ...complete, PORT: 'abc' };
        const tooLarge = { ...complete, PORT: '70000' };

        const loadNotANumber = () => loadConfig(notANumber);
        const loadTooLarge = () => loadConfig(tooLarge);

        expect(loadNotANumber).to.throw('PORT must be a whole number');
        expect(loadTooLarge).to.throw('PORT must be a whole number');
    });

    it('rejects a timeout that is not a positive whole number', () => {
        const zero = { ...complete, AUTH_TIMEOUT_MS: '0' };
        const fraction = { ...complete, DATABASE_QUERY_TIMEOUT_MS: '1.5' };

        const loadZero = () => loadConfig(zero);
        const loadFraction = () => loadConfig(fraction);

        expect(loadZero).to.throw('AUTH_TIMEOUT_MS must be a whole number');
        expect(loadFraction).to.throw('DATABASE_QUERY_TIMEOUT_MS must be a whole number');
    });
});

describe('setting names', () => {
    it('.env.example lists exactly the settings the code reads', () => {
        const listed = namesIn(envExamplePath);
        const read = [...settingNames].sort();

        expect(listed).to.deep.equal(read);
    });

    it('deploy/config.env only uses settings the code reads', () => {
        if (!existsSync(configEnvPath)) {
            return;
        }
        const listed = namesIn(configEnvPath);

        expect(settingNames).to.include.members(listed);
    });
});

function settingsIn(file: string): Environment {
    const text = readFileSync(file, 'utf8');
    return parseEnv(text);
}

function namesIn(file: string): string[] {
    const settings = settingsIn(file);
    const names = Object.keys(settings).filter(isOwnSetting);
    return names.sort();
}

function isOwnSetting(name: string): boolean {
    return !name.startsWith(librarySettingPrefix);
}
