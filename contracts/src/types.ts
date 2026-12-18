export interface DotsDataModel {
    color: string;
}

export interface FabricThreadsDataModel {
    color: string;
}

export interface FabricDataModel {
    name: string;
    columns: number;
    rows: number;
    color: string;
    dots: DotsDataModel;
    threads: FabricThreadsDataModel;
}

export interface ThreadDataModel {
    name: string;
    color: string;
    width: number;
}

export interface NeedlePathDataModel {
    indexesX: number[];
    indexesY: number[];
}

export interface ThreadPathDataModel {
    threadIndex: number;
    needlePath: NeedlePathDataModel;
}

export interface CrosslyDataModel {
    version: string;
    name: string;
    fabric: FabricDataModel;
    threads: ThreadDataModel[];
    pattern: ThreadPathDataModel[];
}

export interface PatternSummary {
    id: string;
    name: string;
    columns: number;
    rows: number;
    updatedAt: string;
}

export interface ListPatternsResponse {
    patterns: PatternSummary[];
}

export interface CreatePatternResponse {
    id: string;
}

export interface RenamePatternRequest {
    name: string;
}

export interface ValidationProblem {
    path: string;
    reason: string;
}

export interface IDataModelValidator {
    validate(value: unknown): ValidationProblem | undefined;
}
