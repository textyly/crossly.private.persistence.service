import type {
    CrosslyDataModel,
    FabricDataModel,
    ThreadDataModel,
    ThreadPathDataModel,
} from '@textyly/crossly-private-persistence-contracts';

export function isPattern(value: unknown): value is CrosslyDataModel {
    const model = value as CrosslyDataModel | null | undefined;

    return !!model
        && isName(model.name)
        && isFabric(model.fabric)
        && areThreads(model.threads)
        && arePaths(model.pattern);
}

export function isName(name: unknown): name is string {
    return typeof name === 'string' && name.trim().length > 0;
}

function isFabric(fabric: FabricDataModel | undefined): boolean {
    return !!fabric
        && !!fabric.name && fabric.name.length > 0
        && fabric.columns > 0
        && fabric.rows > 0
        && !!fabric.color && fabric.color.length > 0
        && !!fabric.dots && !!fabric.dots.color && fabric.dots.color.length > 0
        && !!fabric.threads && !!fabric.threads.color && fabric.threads.color.length > 0;
}

function areThreads(threads: ThreadDataModel[] | undefined): boolean {
    return Array.isArray(threads) && threads.every(isThread);
}

function isThread(thread: ThreadDataModel | undefined): boolean {
    return !!thread
        && !!thread.name && thread.name.length > 0
        && !!thread.color && thread.color.length > 0
        && thread.width > 0;
}

function arePaths(paths: ThreadPathDataModel[] | undefined): boolean {
    return Array.isArray(paths) && paths.every(isPath);
}

function isPath(path: ThreadPathDataModel | undefined): boolean {
    const needlePath = path?.needlePath;

    return !!path
        && !(path.threadIndex < 0)
        && !!needlePath
        && Array.isArray(needlePath.indexesX)
        && Array.isArray(needlePath.indexesY)
        && needlePath.indexesX.length === needlePath.indexesY.length
        && !needlePath.indexesX.some(isNegative)
        && !needlePath.indexesY.some(isNegative);
}

function isNegative(index: number): boolean {
    return index < 0;
}
