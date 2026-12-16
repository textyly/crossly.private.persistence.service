import type { CrosslyDataModel, PatternSummary } from '@textyly/crossly-private-persistence-contracts';

export interface IPatternsManager {
    list(clientId: string): Promise<PatternSummary[]>;
    get(id: string, clientId: string): Promise<Buffer | undefined>;
    create(clientId: string, model: CrosslyDataModel): Promise<string>;
    replace(id: string, clientId: string, model: CrosslyDataModel): Promise<boolean>;
    rename(id: string, clientId: string, name: string): Promise<boolean>;
    delete(id: string, clientId: string): Promise<boolean>;
}
