import { expect } from 'chai';
import request from 'supertest';
import { rose, tulip } from '../../consts.js';
import type { Guest } from '../auth/types.js';
import { gunzipSync, gzipSync } from 'node:zlib';
import { createApp } from '../../../src/createApp.js';
import { authUrl, newGuest } from '../auth/testAuth.js';
import { databaseTimeouts } from '../repository/consts.js';
import type { TestDatabase } from '../repository/types.js';
import { SESSION_COOKIE } from '../../../src/auth/consts.js';
import { MongoDatabase } from '../../../src/db/mongoDatabase.js';
import { createTestDatabase } from '../repository/testDatabase.js';
import { AuthClientResolver } from '../../../src/auth/authClientResolver.js';
import { authTimeoutMs, patternsPath, unknownSessionId } from '../auth/consts.js';
import type { CrosslyDataModel } from '@textyly/crossly-private-persistence-contracts';
import { MongoPatternsRepository } from '../../../src/repository/mongoPatternsRepository.js';

describe('the whole service', () => {
    let testDatabase: TestDatabase;
    let database: MongoDatabase;
    let app: ReturnType<typeof createApp>;

    beforeEach(async () => {
        testDatabase = await createTestDatabase();
        const config = { url: testDatabase.url, ...databaseTimeouts };
        database = new MongoDatabase(config);
        await database.runMigrations();
        const repository = new MongoPatternsRepository(database);
        const authConfig = { url: authUrl(), timeoutMs: authTimeoutMs };
        const resolver = new AuthClientResolver(authConfig);
        app = createApp(repository, resolver);
    });

    afterEach(async () => {
        await database.disconnect();
        await testDatabase.drop();
    });

    function cookieOf(guest: Guest): string {
        return `${SESSION_COOKIE}=${guest.sessionId}`;
    }

    function packed(model: CrosslyDataModel): Buffer {
        const json = JSON.stringify(model);
        return gzipSync(json);
    }

    async function save(guest: Guest, model: CrosslyDataModel): Promise<string> {
        const body = packed(model);
        const response = await request(app).post(patternsPath).set('Cookie', cookieOf(guest)).send(body);

        return response.headers.location;
    }

    async function open(guest: Guest, path: string): Promise<unknown> {
        const response = await request(app).get(path).set('Cookie', cookieOf(guest)).buffer(true).parse((res, done) => {
            const chunks: Buffer[] = [];
            res.on('data', (chunk: Buffer) => chunks.push(chunk));
            res.on('end', () => done(null, Buffer.concat(chunks)));
        });
        const json = gunzipSync(response.body as Buffer).toString('utf8');

        return JSON.parse(json);
    }

    function list(guest: Guest) {
        return request(app).get(patternsPath).set('Cookie', cookieOf(guest));
    }

    it('saves a pattern of a guest, lists it and gives it back', async () => {
        const guest = await newGuest();

        const path = await save(guest, rose);
        const listed = await list(guest);

        expect(listed.body.patterns).to.have.lengthOf(1);
        expect(listed.body.patterns[0]).to.include({ name: 'rose' });
        expect(await open(guest, path)).to.deep.equal(rose);
    });

    it('renames and removes it', async () => {
        const guest = await newGuest();
        const path = await save(guest, rose);
        const cookie = cookieOf(guest);

        await request(app).patch(path).set('Cookie', cookie).send({ name: 'tulip' });
        const renamed = await open(guest, path);
        const removed = await request(app).delete(path).set('Cookie', cookie);
        const listed = await list(guest);

        expect(renamed).to.deep.equal(tulip);
        expect(removed.status).to.equal(204);
        expect(listed.body.patterns).to.deep.equal([]);
    });

    it('keeps the patterns of each guest to themselves', async () => {
        const owner = await newGuest();
        const stranger = await newGuest();
        const path = await save(owner, rose);

        const read = await request(app).get(path).set('Cookie', cookieOf(stranger));
        const listed = await list(stranger);

        expect(read.status).to.equal(404);
        expect(listed.body.patterns).to.deep.equal([]);
    });

    it('refuses a session Auth does not know', async () => {
        const cookie = `${SESSION_COOKIE}=${unknownSessionId}`;

        const read = await request(app).get(patternsPath).set('Cookie', cookie);

        expect(read.status).to.equal(401);
    });
});
