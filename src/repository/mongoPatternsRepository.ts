import * as consts from './consts.js';
import type { IDatabase } from '../db/types.js';
import { Binary, ObjectId, type Db, type WithId } from 'mongodb';
import { StorageUnavailable } from '../errors/storageUnavailable.js';
import type { IPatternsRepository, Pattern, PatternDocument } from './types.js';
import type { PatternSummary } from '@textyly/crossly-private-persistence-contracts';

export class MongoPatternsRepository implements IPatternsRepository {
    public constructor(private readonly database: IDatabase) {}

    public async list(clientId: string): Promise<PatternSummary[]> {
        const owned = { owner: clientId };
        const documents = await this.database.run((db) => this.patterns(db)
            .find(owned)
            .project<WithId<PatternDocument>>(consts.summaryFields)
            .sort(consts.newestFirst)
            .toArray());

        return documents.map(this.summarize.bind(this));
    }

    public async get(id: string, clientId: string): Promise<Pattern | undefined> {
        const owned = this.ownedBy(id, clientId);
        if (!owned) {
            return undefined;
        }

        const document = await this.database.run((db) => this.patterns(db).findOne(owned));
        if (!document) {
            return undefined;
        }

        const { name, version, fabric, threads } = document;
        const paths = Buffer.from(document.paths.buffer);
        return { name, version, fabric, threads, paths };
    }

    public async create(clientId: string, pattern: Pattern): Promise<string> {
        const now = new Date();
        const paths = new Binary(pattern.paths);
        const document = { ...pattern, paths, owner: clientId, createdAt: now, updatedAt: now };
        const result = await this.database.run((db) => this.patterns(db).insertOne(document));

        return result.insertedId.toHexString();
    }

    public async replace(id: string, clientId: string, pattern: Pattern): Promise<boolean> {
        const paths = new Binary(pattern.paths);
        const fields = { ...pattern, paths };
        return this.change(id, clientId, fields);
    }

    public async rename(id: string, clientId: string, name: string): Promise<boolean> {
        const fields = { name };
        return this.change(id, clientId, fields);
    }

    public async delete(id: string, clientId: string): Promise<boolean> {
        const owned = this.ownedBy(id, clientId);
        if (!owned) {
            return false;
        }

        const result = await this.database.run((db) => this.patterns(db).deleteOne(owned));

        return result.deletedCount === 1;
    }

    public async ready(): Promise<boolean> {
        try {
            await this.database.run((db) => db.command(consts.pingCommand));
            return true;
        } catch (error) {
            const reason = error instanceof StorageUnavailable ? error.reason : error;
            console.error(`the database is not ready: ${reason}`);

            return false;
        }
    }

    private async change(id: string, clientId: string, fields: Partial<PatternDocument>): Promise<boolean> {
        const owned = this.ownedBy(id, clientId);
        if (!owned) {
            return false;
        }

        const update = { $set: { ...fields, updatedAt: new Date() } };
        const result = await this.database.run((db) => this.patterns(db).updateOne(owned, update));

        return result.matchedCount === 1;
    }

    private patterns(db: Db) {
        return db.collection<PatternDocument>(consts.patternsCollection);
    }

    private ownedBy(id: string, clientId: string): { _id: ObjectId; owner: string } | undefined {
        if (!ObjectId.isValid(id)) {
            return undefined;
        }

        const _id = new ObjectId(id);
        return { _id, owner: clientId };
    }

    private summarize(document: WithId<PatternDocument>): PatternSummary {
        const { _id, name, fabric } = document;
        const { columns, rows } = fabric;
        const id = _id.toHexString();
        const updatedAt = document.updatedAt.toISOString();

        return { id, name, columns, rows, updatedAt };
    }
}
