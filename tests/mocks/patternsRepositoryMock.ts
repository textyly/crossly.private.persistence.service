import type { PatternSummary } from '@textyly/crossly-private-persistence-contracts';
import type { IPatternsRepository, Pattern } from '../../src/repository/types.js';

type OwnedPattern = Pattern & { clientId: string; updatedAt: Date };

export class PatternsRepositoryMock implements IPatternsRepository {
    private readonly store: Map<string, OwnedPattern> = new Map();
    private added = 0;
    private changed = 0;

    public async list(clientId: string): Promise<PatternSummary[]> {
        const entries = [...this.store.entries()];
        const owned = entries.filter(([, pattern]) => pattern.clientId === clientId);
        const newest = owned.sort(([, a], [, b]) => b.updatedAt.getTime() - a.updatedAt.getTime());

        return newest.map(([id, pattern]) => {
            const { name, updatedAt } = pattern;
            const { columns, rows } = pattern.fabric;
            return { id, name, columns, rows, updatedAt: updatedAt.toISOString() };
        });
    }

    public async get(id: string, clientId: string): Promise<Pattern | undefined> {
        const found = this.store.get(id);
        if (!found || found.clientId !== clientId) {
            return undefined;
        }

        const { name, version, fabric, threads, paths } = found;
        return { name, version, fabric, threads, paths };
    }

    public async create(clientId: string, pattern: Pattern): Promise<string> {
        const id = `pattern-${++this.added}`;
        const updatedAt = this.nextTime();
        this.store.set(id, { ...pattern, clientId, updatedAt });

        return id;
    }

    public async replace(id: string, clientId: string, pattern: Pattern): Promise<boolean> {
        return this.change(id, clientId, pattern);
    }

    public async rename(id: string, clientId: string, name: string): Promise<boolean> {
        return this.change(id, clientId, { name });
    }

    public async delete(id: string, clientId: string): Promise<boolean> {
        const found = await this.get(id, clientId);
        return found ? this.store.delete(id) : false;
    }

    public async ready(): Promise<boolean> {
        return true;
    }

    private change(id: string, clientId: string, fields: Partial<Pattern>): boolean {
        const found = this.store.get(id);
        if (!found || found.clientId !== clientId) {
            return false;
        }

        const updatedAt = this.nextTime();
        this.store.set(id, { ...found, ...fields, updatedAt });
        return true;
    }

    private nextTime(): Date {
        return new Date(++this.changed * 1000);
    }
}
