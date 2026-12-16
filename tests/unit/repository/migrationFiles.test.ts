import { expect } from 'chai';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as consts from './consts.js';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { migrationsFolder } from '../../../src/db/consts.js';
import { MigrationFiles } from '../../../src/db/migrationFiles.js';

describe('MigrationFiles', () => {
    let folder: string;

    beforeEach(async () => {
        const temporary = tmpdir();
        const prefix = join(temporary, consts.temporaryFolderPrefix);
        folder = await mkdtemp(prefix);
    });

    afterEach(async () => {
        await rm(folder, consts.removeFolder);
    });

    async function add(name: string, content: string): Promise<void> {
        const path = join(folder, name);
        await writeFile(path, content);
    }

    it('lists only the JSON files, in name order', async () => {
        await add('0010-tenth.json', '[]');
        await add('0002-second.json', '[]');
        await add('README.md', '');
        const files = new MigrationFiles(folder);

        const listed = await files.list();

        const expected = ['0002-second.json', '0010-tenth.json'];
        expect(listed).to.deep.equal(expected);
    });

    it('reads a file by its name', async () => {
        await add('0001-first.json', '[{ "ping": 1 }]');
        const files = new MigrationFiles(folder);

        const content = await files.read('0001-first.json');

        expect(content).to.equal('[{ "ping": 1 }]');
    });

    it('every migration of the service is a list of commands', async () => {
        const files = new MigrationFiles(migrationsFolder);

        const names = await files.list();

        expect(names).to.not.be.empty;
        for (const name of names) {
            const commands: unknown = JSON.parse(await files.read(name));
            expect(commands).to.be.an('array').that.is.not.empty;
        }
    });
});
