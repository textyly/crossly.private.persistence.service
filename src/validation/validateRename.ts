import { isName } from './isPattern.js';
import { validationErrors } from './consts.js';
import type { UncheckedRename } from './types.js';
import type { NextFunction, Request, Response } from 'express';

export function validateRename(req: Request, res: Response, next: NextFunction): void {
    const body = req.body as UncheckedRename | undefined;
    if (!isName(body?.name)) {
        res.status(400).json(validationErrors.invalidName);
        return;
    }

    next();
}
