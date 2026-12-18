export function isName(name: unknown): name is string {
    return typeof name === 'string' && name.trim().length > 0;
}
