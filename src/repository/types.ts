import type { Binary } from 'mongodb';
import type { FabricDataModel, PatternSummary, ThreadDataModel } from '@textyly/crossly-private-persistence-contracts';

export type Pattern = {
    name: string;
    version: string;
    fabric: FabricDataModel;
    threads: ThreadDataModel[];
    paths: Buffer;
};

export type PatternDocument = Omit<Pattern, 'paths'> & {
    owner: string;
    paths: Binary;
    createdAt: Date;
    updatedAt: Date;
};

export interface IPatternsRepository {
    ready(): Promise<boolean>;
    list(clientId: string): Promise<PatternSummary[]>;
    get(id: string, clientId: string): Promise<Pattern | undefined>;
    create(clientId: string, pattern: Pattern): Promise<string>;
    replace(id: string, clientId: string, pattern: Pattern): Promise<boolean>;
    rename(id: string, clientId: string, name: string): Promise<boolean>;
    delete(id: string, clientId: string): Promise<boolean>;
}
