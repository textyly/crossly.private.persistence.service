export const SESSION_COOKIE = 'crossly_session';

export const sessionErrors = {
    missing: { error: 'no session' },
    invalid: { error: 'invalid or expired session' },
    unavailable: { error: 'sessions cannot be checked right now' },
};

export const validatePath = '/api/v1/auth/validate';

export const unresolvedClient = {
    invalid: { result: 'invalid' },
    unavailable: { result: 'unavailable' },
} as const;
