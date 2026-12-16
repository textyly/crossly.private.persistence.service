import { uploadOptions } from './consts.js';
import express, { type NextFunction, type Request, type Response } from 'express';

export const readUpload = [ignoreContentEncoding, express.raw(uploadOptions)];

function ignoreContentEncoding(req: Request, _res: Response, next: NextFunction): void {
    delete req.headers['content-encoding'];
    next();
}
