import { isPattern } from './isPattern.js';
import { unpack } from '../compression/gzip.js';
import type { NextFunction, Request, Response } from 'express';
import { supportedVersion, validationErrors } from './consts.js';

export async function validatePattern(req: Request, res: Response, next: NextFunction): Promise<void> {
    const body: unknown = req.body;
    const model = Buffer.isBuffer(body) ? await unpack(body).catch(() => undefined) : undefined;
    if (model === undefined) {
        res.status(400).json(validationErrors.notGzip);
        return;
    }

    if (!isPattern(model)) {
        res.status(400).json(validationErrors.invalidPattern);
        return;
    }

    if (model.version !== supportedVersion) {
        res.status(400).json(validationErrors.unsupportedVersion);
        return;
    }

    req.body = model;
    next();
}
