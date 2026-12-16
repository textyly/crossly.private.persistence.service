import { SESSION_COOKIE, sessionErrors } from './consts.js';
import type { IClientResolver, SessionRequest } from './types.js';
import type { NextFunction, RequestHandler, Response } from 'express';

export function requireClient(resolver: IClientResolver): RequestHandler {
    return async (req: SessionRequest, res: Response, next: NextFunction): Promise<void> => {
        const sessionId: unknown = req.cookies?.[SESSION_COOKIE];
        if (!isSessionId(sessionId)) {
            res.status(401).json(sessionErrors.missing);
            return;
        }

        const resolution = await resolver.resolve(sessionId);
        if (resolution.result === 'invalid') {
            res.status(401).json(sessionErrors.invalid);
            return;
        }
        if (resolution.result === 'unavailable') {
            res.status(503).json(sessionErrors.unavailable);
            return;
        }

        req.clientId = resolution.clientId;
        next();
    };
}

function isSessionId(value: unknown): value is string {
    return typeof value === 'string' && value.length > 0;
}
