import { healthAnswers, healthPaths } from './consts.js';
import { Router, type Request, type Response } from 'express';
import type { IPatternsRepository } from '../repository/types.js';

export class HealthController {
    public readonly router: Router = Router();

    public constructor(private readonly repository: IPatternsRepository) {
        this.router.get(healthPaths.health, this.health.bind(this));
        this.router.get(healthPaths.ready, this.ready.bind(this));
    }

    private health(_req: Request, res: Response): void {
        res.json(healthAnswers.healthy);
    }

    private async ready(_req: Request, res: Response): Promise<void> {
        const isReady = await this.repository.ready();
        if (!isReady) {
            res.status(503).json(healthAnswers.notReady);
            return;
        }

        res.json(healthAnswers.ready);
    }
}
