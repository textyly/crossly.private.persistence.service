export const SESSION_COOKIE = 'crossly_session';

export const sessionErrors = {
    missing: { error: 'no session' },
    invalid: { error: 'invalid or expired session' },
    unavailable: { error: 'sessions cannot be checked right now' },
};

export const clientPath = '/api/v1/auth/client';

export const unresolvedClient = {
    invalid: { result: 'invalid' },
    unavailable: { result: 'unavailable' },
} as const;
