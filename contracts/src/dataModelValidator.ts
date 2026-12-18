import { dataModelVersion, reasons } from './consts.js';
import type { IDataModelValidator, ValidationProblem } from './types.js';

type Item = Record<string, unknown>;

export class DataModelValidator implements IDataModelValidator {
    public validate(value: unknown): ValidationProblem | undefined {
        if (!this.isObject(value)) {
            return this.problem('model', reasons.object);
        }

        if (value.version !== dataModelVersion) {
            return this.problem('version', reasons.version);
        }

        if (typeof value.name !== 'string' || value.name.trim().length === 0) {
            return this.problem('name', reasons.text);
        }

        return this.checkFabric(value.fabric) ?? this.checkThreads(value.threads) ?? this.checkPaths(value.pattern);
    }

    private checkFabric(fabric: unknown): ValidationProblem | undefined {
        if (!this.isObject(fabric)) {
            return this.problem('fabric', reasons.object);
        }

        if (!this.isFilled(fabric.name)) {
            return this.problem('fabric.name', reasons.text);
        }

        if (!this.isCount(fabric.columns)) {
            return this.problem('fabric.columns', reasons.positive);
        }

        if (!this.isCount(fabric.rows)) {
            return this.problem('fabric.rows', reasons.positive);
        }

        if (!this.isFilled(fabric.color)) {
            return this.problem('fabric.color', reasons.text);
        }

        return this.checkColor(fabric.dots, 'fabric.dots') ?? this.checkColor(fabric.threads, 'fabric.threads');
    }

    private checkColor(holder: unknown, path: string): ValidationProblem | undefined {
        if (!this.isObject(holder)) {
            return this.problem(path, reasons.object);
        }

        return this.isFilled(holder.color) ? undefined : this.problem(`${path}.color`, reasons.text);
    }

    private checkThreads(threads: unknown): ValidationProblem | undefined {
        if (!Array.isArray(threads)) {
            return this.problem('threads', reasons.list);
        }

        for (let index = 0; index < threads.length; index++) {
            const thread: unknown = threads[index];
            const path = `threads[${index}]`;

            if (!this.isObject(thread)) {
                return this.problem(path, reasons.object);
            }

            if (!this.isFilled(thread.name)) {
                return this.problem(`${path}.name`, reasons.text);
            }

            if (!this.isFilled(thread.color)) {
                return this.problem(`${path}.color`, reasons.text);
            }

            if (!this.isCount(thread.width)) {
                return this.problem(`${path}.width`, reasons.positive);
            }
        }

        return undefined;
    }

    private checkPaths(paths: unknown): ValidationProblem | undefined {
        if (!Array.isArray(paths)) {
            return this.problem('pattern', reasons.list);
        }

        for (let index = 0; index < paths.length; index++) {
            const found = this.checkPath(paths[index], `pattern[${index}]`);
            if (found) {
                return found;
            }
        }

        return undefined;
    }

    private checkPath(threadPath: unknown, path: string): ValidationProblem | undefined {
        if (!this.isObject(threadPath)) {
            return this.problem(path, reasons.object);
        }

        if (!this.isPosition(threadPath.threadIndex)) {
            return this.problem(`${path}.threadIndex`, reasons.index);
        }

        const needlePath = threadPath.needlePath;
        if (!this.isObject(needlePath)) {
            return this.problem(`${path}.needlePath`, reasons.object);
        }

        const { indexesX, indexesY } = needlePath;
        if (!Array.isArray(indexesX)) {
            return this.problem(`${path}.needlePath.indexesX`, reasons.list);
        }

        if (!Array.isArray(indexesY)) {
            return this.problem(`${path}.needlePath.indexesY`, reasons.list);
        }

        if (indexesX.length !== indexesY.length) {
            return this.problem(`${path}.needlePath`, reasons.lengths);
        }

        return this.checkIndexes(indexesX, `${path}.needlePath.indexesX`) ?? this.checkIndexes(indexesY, `${path}.needlePath.indexesY`);
    }

    private checkIndexes(indexes: unknown[], path: string): ValidationProblem | undefined {
        for (let index = 0; index < indexes.length; index++) {
            if (!this.isCoordinate(indexes[index])) {
                return this.problem(`${path}[${index}]`, reasons.coordinate);
            }
        }

        return undefined;
    }

    private problem(path: string, reason: string): ValidationProblem {
        return { path, reason };
    }

    private isObject(value: unknown): value is Item {
        return typeof value === 'object' && value !== null && !Array.isArray(value);
    }

    private isFilled(value: unknown): boolean {
        return typeof value === 'string' && value.length > 0;
    }

    private isCount(value: unknown): boolean {
        return Number.isInteger(value) && (value as number) > 0;
    }

    private isPosition(value: unknown): boolean {
        return Number.isInteger(value) && (value as number) >= 0;
    }

    private isCoordinate(value: unknown): boolean {
        return typeof value === 'number' && value >= 0 && Number.isFinite(value);
    }
}
