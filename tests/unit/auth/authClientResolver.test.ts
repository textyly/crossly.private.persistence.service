import { expect } from 'chai';
import * as consts from './consts.js';
import type { AddressInfo } from 'node:net';
import { createServer, type Server } from 'node:http';
import { ConsoleMock } from '../../mocks/consoleMock.js';
import type { AuthAnswer, ReceivedRequest } from './types.js';
import { unresolvedClient } from '../../../src/auth/consts.js';
import type { ClientResolution } from '../../../src/auth/types.js';
import { AuthClientResolver } from '../../../src/auth/authClientResolver.js';

describe('AuthClientResolver', () => {
    let server: Server;
    let authUrl: string;
    let answer: AuthAnswer;
    let received: ReceivedRequest;
    let written: ConsoleMock;

    beforeEach(async () => {
        received = {};
        written = new ConsoleMock();
        written.start();
        server = createServer((req, res) => {
            received = { url: req.url, cookie: req.headers.cookie };
            res.writeHead(answer.status, consts.jsonHeaders);
            res.end(answer.body);
        });
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        const { port } = server.address() as AddressInfo;
        authUrl = `http://127.0.0.1:${port}`;
    });

    afterEach(async () => {
        written.stop();
        await new Promise<void>((resolve) => server.close(() => resolve()));
    });

    function resolveClient(url: string, timeoutMs: number): Promise<ClientResolution> {
        const config = { url, timeoutMs };
        const resolver = new AuthClientResolver(config);
        return resolver.resolve(consts.sessionId);
    }

    it('returns the client id that Auth answers with', async () => {
        const session = { clientId: 'client-1', guest: true };
        answer = { status: 200, body: JSON.stringify(session) };

        const resolution = await resolveClient(authUrl, consts.answerTimeoutMs);

        const expectedResolution = { result: 'client', clientId: 'client-1' };
        const expectedRequest = { url: '/api/v1/auth/validate', cookie: 'crossly_session=session-1' };
        expect(resolution).to.deep.equal(expectedResolution);
        expect(received).to.deep.equal(expectedRequest);
    });

    it('reports an invalid session when Auth answers 401', async () => {
        answer = consts.authAnswers.unauthorized;

        const resolution = await resolveClient(authUrl, consts.answerTimeoutMs);

        expect(resolution).to.deep.equal(unresolvedClient.invalid);
    });

    it('reports Auth as unavailable when it answers with an error', async () => {
        answer = consts.authAnswers.failed;

        const resolution = await resolveClient(authUrl, consts.answerTimeoutMs);

        expect(resolution).to.deep.equal(unresolvedClient.unavailable);
        expect(written.errors).to.have.lengthOf(1);
        expect(written.errors[0]).to.include(`Auth answered ${consts.authAnswers.failed.status}`);
    });

    it('reports Auth as unavailable when its answer has no client id', async () => {
        answer = consts.authAnswers.withoutClientId;

        const resolution = await resolveClient(authUrl, consts.answerTimeoutMs);

        expect(resolution).to.deep.equal(unresolvedClient.unavailable);
    });

    it('reports Auth as unavailable when it answers too slowly', async () => {
        server.removeAllListeners('request');
        server.on('request', (_req, res) => setTimeout(() => res.end('{}'), consts.slowAnswerMs));

        const resolution = await resolveClient(authUrl, consts.shortAnswerTimeoutMs);

        expect(resolution).to.deep.equal(unresolvedClient.unavailable);
    });

    it('reports Auth as unavailable when it cannot be reached', async () => {
        const resolution = await resolveClient(consts.unreachableAuthUrl, consts.answerTimeoutMs);

        expect(resolution).to.deep.equal(unresolvedClient.unavailable);
        expect(written.errors).to.have.lengthOf(1);
        expect(written.errors[0]).to.include('Auth cannot be reached');
    });
});
