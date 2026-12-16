export function insertStep(name: string): string {
    return JSON.stringify([{ insert: 'steps', documents: [{ name }] }]);
}

export const failingAfterAnIndex = JSON.stringify([
    { createIndexes: 'half', indexes: [{ key: { name: 1 }, name: 'by_name' }] },
    { notACommand: 1 },
]);
