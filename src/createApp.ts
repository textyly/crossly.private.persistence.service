import cookieParser from 'cookie-parser';
import express, { type Express } from 'express';
import type { IClientResolver } from './auth/types.js';
import { patternsPath } from './controllers/consts.js';
import { requireClient } from './auth/requireClient.js';
import { handleErrors } from './errors/handleErrors.js';
import { PatternsManager } from './managers/patternsManager.js';
import type { IPatternsRepository } from './repository/types.js';
import { HealthController } from './controllers/healthController.js';
import { PatternsController } from './controllers/patternsController.js';

export function createApp(repository: IPatternsRepository, resolver: IClientResolver): Express {
    const app = express();

    app.use(cookieParser());

    const healthController = new HealthController(repository);
    app.use(healthController.router);

    const manager = new PatternsManager(repository);
    const patternsController = new PatternsController(manager);

    const clientRequired = requireClient(resolver);

    app.use(patternsPath, clientRequired, patternsController.router);
    app.use(handleErrors);

    return app;
}
