import { sessionPrefix } from './consts.js';
import { unresolvedClient } from '../../src/auth/consts.js';
import type { IClientResolver, ClientResolution } from '../../src/auth/types.js';

export class ClientResolverMock implements IClientResolver {
    public async resolve(sessionId: string): Promise<ClientResolution> {
        if (sessionId === 'auth-down') {
            return unresolvedClient.unavailable;
        }
        if (sessionId.startsWith(sessionPrefix)) {
            const clientId = sessionId.slice(sessionPrefix.length);
            return { result: 'client', clientId };
        }

        return unresolvedClient.invalid;
    }
}
