import type { LemonadeEntryFile, SeedDocument } from './types';

/** Convert the portable seed graph to Lemonade's native content-only draft import. */
export function createLemonadeEntryFile(seed: SeedDocument): LemonadeEntryFile {
    if (seed.format !== 'resume25-lemonade-seed' || seed.version !== 1) throw new Error('Unsupported seed format');
    if (seed.entries.length < 1 || seed.entries.length > 100) throw new Error('An entries file needs 1–100 entries');
    const identities = new Map<string, string>();
    for (const entry of seed.entries) {
        const prefix = `${entry.content_type}:`;
        const id = entry.seed_key.slice(prefix.length);
        if (!/^[a-z][a-z0-9_]{0,47}$/.test(entry.content_type) || !entry.seed_key.startsWith(prefix)
            || id.length > 64 || !/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(id)) throw new Error(`Invalid file-local identity: ${entry.seed_key}`);
        if (identities.has(entry.seed_key)) throw new Error(`Duplicate file-local identity: ${entry.seed_key}`);
        identities.set(entry.seed_key, id);
    }
    const convert = (value: unknown): unknown => {
        if (Array.isArray(value)) return value.map(convert);
        if (!value || typeof value !== 'object') return value;
        const record = value as Record<string, unknown>;
        if ('$ref' in record) {
            if (Object.keys(record).length !== 1 || typeof record.$ref !== 'string' || !identities.has(record.$ref)) throw new Error('Missing or invalid file-local reference');
            return record.$ref;
        }
        return Object.fromEntries(Object.entries(record).map(([key, item]) => [key, convert(item)]));
    };
    const file: LemonadeEntryFile = { format: 'lemonade-entries', version: 1, entries: {} };
    for (const entry of seed.entries) {
        if (!Object.hasOwn(file.entries, entry.content_type)) file.entries[entry.content_type] = [];
        file.entries[entry.content_type]!.push({ id: identities.get(entry.seed_key)!, fields: convert(entry.fields) as Record<string, unknown> });
    }
    if (Buffer.byteLength(JSON.stringify(file, null, 2) + '\n') > 2 * 1024 * 1024) throw new Error('An entries file cannot exceed 2 MiB');
    return file;
}
