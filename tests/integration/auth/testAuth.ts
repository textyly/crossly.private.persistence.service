import type { Guest } from './types.js';
import { missingAuthUrl, newSessionPath } from './consts.js';
import { SESSION_COOKIE } from '../../../src/auth/consts.js';
import type { SessionResponse } from '@textyly/crossly-client-auth-contracts';

export function authUrl(): string {
    const url = process.env.TEST_AUTH_URL;
    if (!url) {
        throw new Error(missingAuthUrl);
    }

    return url;
}

export async function newGuest(): Promise<Guest> {
    const address = new URL(newSessionPath, authUrl());
    const request = { method: 'POST' };
    const response = await fetch(address, request);
    const session = await response.json() as SessionResponse;

    const cookies = response.headers.getSetCookie();
    const prefix = `${SESSION_COOKIE}=`;
    const cookie = cookies.find((line) => line.startsWith(prefix)) as string;
    const sessionId = cookie.slice(prefix.length).split(';')[0];

    return { sessionId, clientId: session.clientId };
}
