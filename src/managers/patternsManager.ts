import type { IPatternsManager } from './types.js';
import { pack, packText, unpackText } from '../compression/gzip.js';
import type { IPatternsRepository, Pattern } from '../repository/types.js';
import type { CrosslyDataModel, PatternSummary } from '@textyly/crossly-private-persistence-contracts';

export class PatternsManager implements IPatternsManager {
    public constructor(private readonly repository: IPatternsRepository) {}

    public async list(clientId: string): Promise<PatternSummary[]> {
        return this.repository.list(clientId);
    }

    public async get(id: string, clientId: string): Promise<Buffer | undefined> {
        const pattern = await this.repository.get(id, clientId);
        return pattern && this.toPackedModel(pattern);
    }

    public async create(clientId: string, model: CrosslyDataModel): Promise<string> {
        const pattern = await this.toPattern(model);
        return this.repository.create(clientId, pattern);
    }

    public async replace(id: string, clientId: string, model: CrosslyDataModel): Promise<boolean> {
        const pattern = await this.toPattern(model);
        return this.repository.replace(id, clientId, pattern);
    }

    public async rename(id: string, clientId: string, name: string): Promise<boolean> {
        return this.repository.rename(id, clientId, name);
    }

    public async delete(id: string, clientId: string): Promise<boolean> {
        return this.repository.delete(id, clientId);
    }

    private async toPattern(model: CrosslyDataModel): Promise<Pattern> {
        const { version, name, fabric, threads } = model;
        const paths = await pack(model.pattern);

        return { version, name, fabric, threads, paths };
    }

    private async toPackedModel(stored: Pattern): Promise<Buffer> {
        const { version, name, fabric, threads } = stored;
        const known = { version, name, fabric, threads };
        const fields = JSON.stringify(known);
        const paths = await unpackText(stored.paths);
        const openFields = fields.slice(0, -1);
        const json = `${openFields},"pattern":${paths}}`;

        return packText(json);
    }
}
