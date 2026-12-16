import { expect } from 'chai';
import { sampleConfig } from './consts.js';
import { logConfig } from '../../../src/config/logConfig.js';

describe('logConfig', () => {
    it('prints the settings without the database password', () => {
        const line = logged('mongodb://app:topsecret@db:27017/patterns?password=othersecret');

        expect(line).to.include('mongodb://app:***@db:27017/patterns');
        expect(line).to.include('"port":8080');
        expect(line).not.to.include('secret');
    });

    it('hides the whole address when it cannot be read', () => {
        const line = logged('host=db password=topsecret');

        expect(line).to.include('"url":"***"');
        expect(line).not.to.include('secret');
    });
});

function logged(databaseUrl: string): string {
    const db = { ...sampleConfig.db, url: databaseUrl };
    const config = { ...sampleConfig, db };
    const lines: string[] = [];
    const originalLog = console.log;
    console.log = (line: string) => lines.push(line);
    try {
        logConfig(config);
    } finally {
        console.log = originalLog;
    }

    return lines.join('\n');
}
