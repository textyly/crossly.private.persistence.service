import type { Request } from 'express';

export type AuthConfig = {
    url: string;
    timeoutMs: number;
};

export type ClientResolution =
    | { result: 'client'; clientId: string }
    | { result: 'invalid' }
    | { result: 'unavailable' };

export interface IClientResolver {
    resolve(sessionId: string): Promise<ClientResolution>;
}

export interface SessionRequest extends Request {
    clientId?: string;
}
