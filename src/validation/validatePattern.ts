import { DataModelValidator } from '@textyly/crossly-private-persistence-contracts';
import { unpack } from '../compression/gzip.js';
import { validationErrors, versionPath } from './consts.js';
import type { NextFunction, Request, Response } from 'express';

const validator = new DataModelValidator();

export async function validatePattern(req: Request, res: Response, next: NextFunction): Promise<void> {
    const body: unknown = req.body;
    const model = Buffer.isBuffer(body) ? await unpack(body).catch(() => undefined) : undefined;
    if (model === undefined) {
        res.status(400).json(validationErrors.notGzip);
        return;
    }

    const problem = validator.validate(model);
    if (problem?.path === versionPath) {
        res.status(400).json(validationErrors.unsupportedVersion);
        return;
    }

    if (problem) {
        const answer = { ...validationErrors.invalidPattern, problem: `${problem.path} ${problem.reason}` };
        res.status(400).json(answer);
        return;
    }

    req.body = model;
    next();
}
