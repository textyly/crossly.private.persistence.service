import { expect } from 'chai';
import { authUrl, newGuest } from './testAuth.js';
import { authTimeoutMs, unknownSessionId } from './consts.js';
import { unresolvedClient } from '../../../src/auth/consts.js';
import { AuthClientResolver } from '../../../src/auth/authClientResolver.js';

describe('AuthClientResolver with the real Auth service', () => {
    let resolver: AuthClientResolver;

    before(() => {
        const config = { url: authUrl(), timeoutMs: authTimeoutMs };
        resolver = new AuthClientResolver(config);
    });

    it('resolves a guest session to the client id Auth gave it', async () => {
        const guest = await newGuest();

        const resolution = await resolver.resolve(guest.sessionId);

        const expected = { result: 'client', clientId: guest.clientId };
        expect(resolution).to.deep.equal(expected);
    });

    it('gives every guest a client id of their own', async () => {
        const first = await newGuest();
        const second = await newGuest();

        expect(first.clientId).not.to.equal(second.clientId);
    });

    it('reports a session Auth does not know as invalid', async () => {
        const resolution = await resolver.resolve(unknownSessionId);

        expect(resolution).to.deep.equal(unresolvedClient.invalid);
    });
});
