import { gunzipAsync, gzipAsync } from './consts.js';

export async function pack(value: unknown): Promise<Buffer> {
    const json = JSON.stringify(value);
    return packText(json);
}

export async function unpack(packed: Buffer): Promise<unknown> {
    const text = await unpackText(packed);
    return JSON.parse(text);
}

export async function packText(text: string): Promise<Buffer> {
    return gzipAsync(text);
}

export async function unpackText(packed: Buffer): Promise<string> {
    const bytes = await gunzipAsync(packed);
    return bytes.toString('utf8');
}
