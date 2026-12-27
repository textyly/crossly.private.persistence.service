import type { Guest } from './types.js';
import { missingAuthUrl, loginPath } from './consts.js';
import { SESSION_COOKIE, accountPath } from '../../../src/auth/consts.js';
import type { AccountResponse } from '@textyly/crossly-client-auth-contracts';

export function authUrl(): string {
    const url = process.env.TEST_AUTH_URL;
    if (!url) {
        throw new Error(missingAuthUrl);
    }

    return url;
}

export async function newGuest(): Promise<Guest> {
    const address = new URL(loginPath, authUrl());
    const request = { method: 'POST' };
    const response = await fetch(address, request);

    const cookies = response.headers.getSetCookie();
    const prefix = `${SESSION_COOKIE}=`;
    const cookie = cookies.find((line) => line.startsWith(prefix)) as string;
    const sessionId = cookie.slice(prefix.length).split(';')[0];

    const clientId = await clientIdOf(sessionId);

    return { sessionId, clientId };
}

async function clientIdOf(sessionId: string): Promise<string> {
    const address = new URL(accountPath, authUrl());
    const headers = { cookie: `${SESSION_COOKIE}=${sessionId}` };
    const request = { headers };
    const response = await fetch(address, request);
    const session = await response.json() as AccountResponse;

    return session.clientId;
}
