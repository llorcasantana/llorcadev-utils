/**
 * Agrupa por la clave que devuelva `keyFn`. Las claves se convierten a
 * string, como en todo `Record`. Para claves no-string, usa `groupByMap`.
 */
export function groupBy<T>(items: readonly T[], keyFn: (item: T) => string): Record<string, T[]> {
    const out: Record<string, T[]> = {};
    for (const item of items) {
        const key = keyFn(item);
        (out[key] ??= []).push(item);
    }
    return out;
}

/** Igual que `groupBy`, pero conserva el tipo exacto de la clave en un Map. */
export function groupByMap<T, K>(items: readonly T[], keyFn: (item: T) => K): Map<K, T[]> {
    const out = new Map<K, T[]>();
    for (const item of items) {
        const key = keyFn(item);
        const bucket = out.get(key);
        if (bucket) bucket.push(item);
        else out.set(key, [item]);
    }
    return out;
}

/** Quita duplicados conservando el primer ejemplar de cada clave. */
export function dedupeBy<T, K>(items: readonly T[], keyFn: (item: T) => K): T[] {
    const seen = new Set<K>();
    const out: T[] = [];
    for (const item of items) {
        const key = keyFn(item);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(item);
    }
    return out;
}

/** Parte un array en trozos de `size`. El último puede ser más corto. */
export function chunk<T>(items: readonly T[], size: number): T[][] {
    if (size < 1) throw new RangeError("chunk: size must be at least 1");
    const out: T[][] = [];
    for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
    return out;
}
