import { expect } from 'chai';
import { model, largestPoints, specExample, timeLimitMs } from './consts.js';
import { dataModelVersion, DataModelValidator, type CrosslyDataModel } from '@textyly/crossly-private-persistence-contracts';

type Change = (copy: any) => void;

function changed(change: Change): unknown {
    const copy = structuredClone(model);
    change(copy);

    return copy;
}

const validator = new DataModelValidator();

function pathOf(value: unknown): string | undefined {
    return validator.validate(value)?.path;
}

describe('contracts: DataModelValidator', () => {
    it('has the version of the data model', () => {
        expect(dataModelVersion).to.equal('0.0.0.1');
    });

    describe('accepts', () => {
        it('a valid data model', () => {
            expect(validator.validate(model)).to.equal(undefined);
        });

        it('the example of the data model specification', () => {
            expect(validator.validate(specExample)).to.equal(undefined);
        });

        it('coordinates that are not whole numbers, because the specification says number', () => {
            const halves = changed((copy) => { copy.pattern[0].needlePath.indexesX = [0.5, 1.5, 2.5, 3.5]; });

            expect(validator.validate(halves)).to.equal(undefined);
        });

        it('a data model with no threads and no paths, a drawing undone to nothing', () => {
            const empty = changed((copy) => { copy.threads = []; copy.pattern = []; });

            expect(validator.validate(empty)).to.equal(undefined);
        });

        it('a path with no points', () => {
            const empty = changed((copy) => { copy.pattern[0].needlePath = { indexesX: [], indexesY: [] }; });

            expect(validator.validate(empty)).to.equal(undefined);
        });

        it('a name with spaces around it', () => {
            const spaced = changed((copy) => { copy.name = '  my pattern  '; });

            expect(validator.validate(spaced)).to.equal(undefined);
        });

        it('a model it was given without changing it', () => {
            const before = structuredClone(model);

            validator.validate(model);

            expect(model).to.deep.equal(before);
        });
    });

    describe('rejects, and says where', () => {
        [undefined, null, 'text', 5, []].forEach((value) => {
            it(`${JSON.stringify(value)} instead of an object`, () => {
                expect(pathOf(value)).to.equal('model');
            });
        });

        it('another version', () => {
            expect(pathOf(changed((copy) => { copy.version = '0.0.0.2'; }))).to.equal('version');
        });

        it('a missing version', () => {
            expect(pathOf(changed((copy) => { delete copy.version; }))).to.equal('version');
        });

        ['', '   ', 5, null].forEach((name) => {
            it(`the name ${JSON.stringify(name)}`, () => {
                expect(pathOf(changed((copy) => { copy.name = name; }))).to.equal('name');
            });
        });

        it('a missing fabric', () => {
            expect(pathOf(changed((copy) => { delete copy.fabric; }))).to.equal('fabric');
        });

        ['name', 'color'].forEach((field) => {
            it(`an empty fabric ${field}`, () => {
                expect(pathOf(changed((copy) => { copy.fabric[field] = ''; }))).to.equal(`fabric.${field}`);
            });
        });

        ['columns', 'rows'].forEach((field) => {
            [0, -1, 2.5, '5', null].forEach((value) => {
                it(`the fabric ${field} ${JSON.stringify(value)}`, () => {
                    expect(pathOf(changed((copy) => { copy.fabric[field] = value; }))).to.equal(`fabric.${field}`);
                });
            });
        });

        ['dots', 'threads'].forEach((field) => {
            it(`a missing fabric ${field}`, () => {
                expect(pathOf(changed((copy) => { delete copy.fabric[field]; }))).to.equal(`fabric.${field}`);
            });

            it(`an empty fabric ${field} colour`, () => {
                expect(pathOf(changed((copy) => { copy.fabric[field].color = ''; }))).to.equal(`fabric.${field}.color`);
            });
        });

        it('threads that are not a list', () => {
            expect(pathOf(changed((copy) => { copy.threads = {}; }))).to.equal('threads');
        });

        it('a thread that is not an object', () => {
            expect(pathOf(changed((copy) => { copy.threads = [null]; }))).to.equal('threads[0]');
        });

        it('a thread without a name', () => {
            expect(pathOf(changed((copy) => { copy.threads[0].name = ''; }))).to.equal('threads[0].name');
        });

        it('a thread without a colour', () => {
            expect(pathOf(changed((copy) => { copy.threads.push({ name: 'a', color: '', width: 1 }); }))).to.equal('threads[1].color');
        });

        [0, -1, 10.5, '10', null].forEach((width) => {
            it(`the thread width ${JSON.stringify(width)}`, () => {
                expect(pathOf(changed((copy) => { copy.threads[0].width = width; }))).to.equal('threads[0].width');
            });
        });

        it('a pattern that is not a list', () => {
            expect(pathOf(changed((copy) => { copy.pattern = 'x'; }))).to.equal('pattern');
        });

        it('a path that is not an object', () => {
            expect(pathOf(changed((copy) => { copy.pattern = [1]; }))).to.equal('pattern[0]');
        });

        [-1, 0.5, '0', null, undefined].forEach((threadIndex) => {
            it(`the thread number ${JSON.stringify(threadIndex)}`, () => {
                expect(pathOf(changed((copy) => { copy.pattern[0].threadIndex = threadIndex; }))).to.equal('pattern[0].threadIndex');
            });
        });

        it('a path without a needle path', () => {
            expect(pathOf(changed((copy) => { delete copy.pattern[0].needlePath; }))).to.equal('pattern[0].needlePath');
        });

        it('indexesX that is not a list', () => {
            expect(pathOf(changed((copy) => { copy.pattern[0].needlePath.indexesX = 'x'; }))).to.equal('pattern[0].needlePath.indexesX');
        });

        it('indexesY that is not a list', () => {
            expect(pathOf(changed((copy) => { delete copy.pattern[0].needlePath.indexesY; }))).to.equal('pattern[0].needlePath.indexesY');
        });

        it('X and Y lists of different lengths', () => {
            expect(pathOf(changed((copy) => { copy.pattern[0].needlePath.indexesY.pop(); }))).to.equal('pattern[0].needlePath');
        });

        it('a negative X, naming the place', () => {
            expect(pathOf(changed((copy) => { copy.pattern[0].needlePath.indexesX[2] = -2; }))).to.equal('pattern[0].needlePath.indexesX[2]');
        });

        it('a negative Y, naming the place', () => {
            expect(pathOf(changed((copy) => { copy.pattern[0].needlePath.indexesY[3] = -1; }))).to.equal('pattern[0].needlePath.indexesY[3]');
        });

        it('a coordinate that is a text', () => {
            expect(pathOf(changed((copy) => { copy.pattern[0].needlePath.indexesY[1] = '2'; }))).to.equal('pattern[0].needlePath.indexesY[1]');
        });

        it('a missing coordinate', () => {
            expect(pathOf(changed((copy) => { delete copy.pattern[0].needlePath.indexesX[1]; }))).to.equal('pattern[0].needlePath.indexesX[1]');
        });

        it('a problem in a later path, naming that path', () => {
            const later = changed((copy) => { copy.pattern.push({ threadIndex: 0, needlePath: { indexesX: [0, -4], indexesY: [0, 4] } }); });

            expect(pathOf(later)).to.equal('pattern[1].needlePath.indexesX[1]');
        });

        it('with a reason a person can read', () => {
            const found = validator.validate(changed((copy) => { copy.fabric.columns = 0; }));

            expect(found).to.deep.equal({ path: 'fabric.columns', reason: 'must be a whole number greater than 0' });
        });

        it('the first problem when there are several', () => {
            const broken = changed((copy) => { copy.name = ''; copy.fabric.rows = 0; copy.pattern[0].needlePath.indexesX[0] = -1; });

            expect(pathOf(broken)).to.equal('name');
        });
    });

    describe('speed', () => {
        it('checks a path of a million points quickly', () => {
            const points = Array.from({ length: largestPoints }, (_, index) => index % 1000);
            const big = changed((copy) => { copy.pattern[0].needlePath = { indexesX: points, indexesY: points }; }) as CrosslyDataModel;

            const started = performance.now();
            const found = validator.validate(big);
            const elapsed = performance.now() - started;

            expect(found).to.equal(undefined);
            expect(elapsed).to.be.lessThan(timeLimitMs);
        });
    });
});
