import { readUpload } from './readUpload.js';
import type { SessionRequest } from '../auth/types.js';
import express, { Router, type Response } from 'express';
import { noSuchPattern, patternsPath } from './consts.js';
import type { IPatternsManager } from '../managers/types.js';
import { validateRename } from '../validation/validateRename.js';
import { validatePattern } from '../validation/validatePattern.js';
import type {
    CrosslyDataModel,
    ListPatternsResponse,
    RenamePatternRequest,
    CreatePatternResponse,
} from '@textyly/crossly-private-persistence-contracts';

export class PatternsController {
    public readonly router: Router = Router();

    public constructor(private readonly manager: IPatternsManager) {
        const json = express.json();

        this.router.get('/', this.list.bind(this));
        this.router.get('/:id', this.get.bind(this));
        this.router.post('/', readUpload, validatePattern, this.create.bind(this));
        this.router.put('/:id', readUpload, validatePattern, this.replace.bind(this));
        this.router.patch('/:id', json, validateRename, this.rename.bind(this));
        this.router.delete('/:id', this.delete.bind(this));
    }

    private async list(req: SessionRequest, res: Response): Promise<void> {
        const clientId = req.clientId as string;
        const patterns = await this.manager.list(clientId);

        const answer: ListPatternsResponse = { patterns };
        res.json(answer);
    }

    private async get(req: SessionRequest, res: Response): Promise<void> {
        const clientId = req.clientId as string;
        const id = req.params.id as string;
        const body = await this.manager.get(id, clientId);

        if (!body) {
            res.status(404).json(noSuchPattern);
            return;
        }

        res.type('application/octet-stream').send(body);
    }

    private async create(req: SessionRequest, res: Response): Promise<void> {
        const clientId = req.clientId as string;
        const model = req.body as CrosslyDataModel;
        const id = await this.manager.create(clientId, model);

        const address = `${patternsPath}/${id}`;
        const answer: CreatePatternResponse = { id };
        res.status(201).location(address).json(answer);
    }

    private async replace(req: SessionRequest, res: Response): Promise<void> {
        const clientId = req.clientId as string;
        const id = req.params.id as string;
        const model = req.body as CrosslyDataModel;
        const replaced = await this.manager.replace(id, clientId, model);

        this.answerChange(res, replaced, 200);
    }

    private async rename(req: SessionRequest, res: Response): Promise<void> {
        const clientId = req.clientId as string;
        const id = req.params.id as string;
        const { name } = req.body as RenamePatternRequest;
        const renamed = await this.manager.rename(id, clientId, name);

        this.answerChange(res, renamed, 200);
    }

    private async delete(req: SessionRequest, res: Response): Promise<void> {
        const clientId = req.clientId as string;
        const id = req.params.id as string;
        const deleted = await this.manager.delete(id, clientId);

        this.answerChange(res, deleted, 204);
    }

    private answerChange(res: Response, found: boolean, status: number): void {
        if (!found) {
            res.status(404).json(noSuchPattern);
            return;
        }

        res.status(status).end();
    }
}
