import { expect } from 'chai';
import request from 'supertest';
import * as consts from './consts.js';
import { gunzipSync, gzipSync } from 'node:zlib';
import { rose, tulip } from '../../consts.js';
import { createApp } from '../../../src/createApp.js';
import { errorAnswers } from '../../../src/errors/consts.js';
import { ClientResolverMock } from '../../mocks/clientResolverMock.js';
import { healthAnswers, noSuchPattern } from '../../../src/controllers/consts.js';
import type { IPatternsRepository } from '../../../src/repository/types.js';
import { PatternsRepositoryMock } from '../../mocks/patternsRepositoryMock.js';
import type { CrosslyDataModel } from '@textyly/crossly-private-persistence-contracts';

const { cookies, patternsPath } = consts;

describe('patterns API', () => {
    let app: ReturnType<typeof createApp>;

    beforeEach(() => {
        const repository = new PatternsRepositoryMock();
        const resolver = new ClientResolverMock();
        app = createApp(repository, resolver);
    });

    function packed(model: CrosslyDataModel): Buffer {
        const json = JSON.stringify(model);
        return gzipSync(json);
    }

    function upload(method: 'post' | 'put', path: string, body: Buffer, cookie = cookies.userOne) {
        return request(app)[method](path)
            .set('Cookie', cookie)
            .set('Content-Type', 'application/json')
            .set('Content-Encoding', 'gzip')
            .serialize((value) => value)
            .send(body as unknown as string);
    }

    async function save(model: CrosslyDataModel): Promise<string> {
        const response = await upload('post', patternsPath, packed(model));
        return `${patternsPath}/${response.body.id}`;
    }

    function read(path: string, cookie = cookies.userOne) {
        return request(app).get(path).set('Cookie', cookie).buffer(true).parse((res, done) => {
            const chunks: Buffer[] = [];
            res.on('data', (chunk: Buffer) => chunks.push(chunk));
            res.on('end', () => done(null, Buffer.concat(chunks)));
        });
    }

    async function open(path: string): Promise<unknown> {
        const response = await read(path);
        const json = gunzipSync(response.body as Buffer).toString('utf8');

        return JSON.parse(json);
    }

    function list(cookie = cookies.userOne) {
        return request(app).get(patternsPath).set('Cookie', cookie);
    }

    function rename(path: string, body: object, cookie = cookies.userOne) {
        return request(app).patch(path).set('Cookie', cookie).send(body);
    }

    it('answers /health and /ready without a session', async () => {
        const health = await request(app).get('/health');
        const ready = await request(app).get('/ready');

        expect(health.body).to.deep.equal(healthAnswers.healthy);
        expect(ready.body).to.deep.equal(healthAnswers.ready);
    });

    it('rejects requests without a session Auth knows with 401', async () => {
        const nothing = await request(app).get(patternsPath);
        const unknown = await list(cookies.unknown);
        const writing = await upload('post', patternsPath, packed(rose), cookies.unknown);

        expect([nothing.status, unknown.status, writing.status]).to.deep.equal([401, 401, 401]);
    });

    it('answers 503 when sessions cannot be checked', async () => {
        const response = await list(cookies.authDown);

        expect(response.status).to.equal(503);
    });

    it('saves a pattern, says where it is and gives it back', async () => {
        const saved = await upload('post', patternsPath, packed(rose));

        const path = `${patternsPath}/${saved.body.id}`;
        expect(saved.status).to.equal(201);
        expect(saved.headers.location).to.equal(path);
        expect(await open(path)).to.deep.equal(rose);
    });

    it('saves an upload that does not say what type it is', async () => {
        const body = packed(rose);

        const saved = await request(app).post(patternsPath).set('Cookie', cookies.userOne).send(body);

        expect(saved.status).to.equal(201);
    });

    it('lists the name and size of each pattern, the newest first', async () => {
        await save(rose);
        await save(tulip);

        const response = await list();

        const names = response.body.patterns.map((pattern: { name: string }) => pattern.name);
        const [first] = response.body.patterns;
        expect(names).to.deep.equal(['tulip', 'rose']);
        expect(Object.keys(first)).to.deep.equal(['id', 'name', 'columns', 'rows', 'updatedAt']);
        expect(first).to.include({ columns: 120, rows: 80 });
    });

    it('replaces a pattern, also with the same drawing', async () => {
        const path = await save(rose);

        const unchanged = await upload('put', path, packed(rose));
        const changed = await upload('put', path, packed(tulip));

        expect([unchanged.status, changed.status]).to.deep.equal([200, 200]);
        expect(await open(path)).to.deep.equal(tulip);
    });

    it('renames a pattern, also to the name it has', async () => {
        const path = await save(rose);

        const unchanged = await rename(path, { name: 'rose' });
        const changed = await rename(path, { name: 'tulip' });

        expect([unchanged.status, changed.status]).to.deep.equal([200, 200]);
        expect(await open(path)).to.deep.equal(tulip);
    });

    it('rejects a name that is missing or empty with 400', async () => {
        const path = await save(rose);

        const missing = await rename(path, {});
        const empty = await rename(path, { name: '  ' });

        expect([missing.status, empty.status]).to.deep.equal([400, 400]);
    });

    it('removes a pattern', async () => {
        const path = await save(rose);

        const removed = await request(app).delete(path).set('Cookie', cookies.userOne);
        const found = await request(app).get(path).set('Cookie', cookies.userOne);

        expect(removed.status).to.equal(204);
        expect(found.status).to.equal(404);
        expect(found.body).to.deep.equal(noSuchPattern);
    });

    it('answers 404 for the pattern of someone else', async () => {
        const path = await save(rose);

        const reading = await request(app).get(path).set('Cookie', cookies.userTwo);
        const replacing = await upload('put', path, packed(tulip), cookies.userTwo);
        const renaming = await rename(path, { name: 'tulip' }, cookies.userTwo);
        const removing = await request(app).delete(path).set('Cookie', cookies.userTwo);
        const listed = await list(cookies.userTwo);

        const statuses = [reading.status, replacing.status, renaming.status, removing.status];
        expect(statuses).to.deep.equal([404, 404, 404, 404]);
        expect(listed.body.patterns).to.deep.equal([]);
    });

    for (const { what, body, error } of consts.refusedUploads) {
        it(`rejects an upload of ${what} with 400`, async () => {
            const response = await upload('post', patternsPath, body);

            expect(response.status).to.equal(400);
            expect(response.body).to.deep.equal({ error });
        });
    }

    it('answers 503 when the database cannot be used', async () => {
        const response = await failingWith(consts.databaseGone);

        expect(response.status).to.equal(503);
        expect(response.body).to.deep.equal(errorAnswers.unavailable);
    });

    it('answers 500 when storage fails', async () => {
        const response = await failingWith(consts.storageDown);

        expect(response.status).to.equal(500);
    });

    async function failingWith(failure: Error) {
        const fail = () => Promise.reject(failure);
        const failing: IPatternsRepository = {
            list: fail,
            get: fail,
            create: fail,
            replace: fail,
            rename: fail,
            delete: fail,
            ready: () => Promise.resolve(false),
        };
        const resolver = new ClientResolverMock();
        app = createApp(failing, resolver);

        const originalError = console.error;
        console.error = () => {};
        try {
            return await list();
        } finally {
            console.error = originalError;
        }
    }
});
