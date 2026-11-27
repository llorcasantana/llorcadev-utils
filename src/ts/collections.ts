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

type SortKey<T> = (item: T) => string | number | Date;

/**
 * Ordena por una o varias claves, ascendente, sin tocar el original.
 * Desempata por la siguiente clave: `sortBy(people, p => p.lastName, p => p.firstName)`.
 */
export function sortBy<T>(items: readonly T[], ...keys: Array<SortKey<T>>): T[] {
    if (keys.length === 0) throw new RangeError("sortBy: pass at least one key function");
    const valueOf = (v: string | number | Date): number | string => (v instanceof Date ? v.getTime() : v);
    return [...items].sort((a, b) => {
        for (const key of keys) {
            const va = valueOf(key(a));
            const vb = valueOf(key(b));
            if (va < vb) return -1;
            if (va > vb) return 1;
        }
        return 0;
    });
}

/** Divide en dos arrays: los que cumplen el predicado y los que no. Orden conservado. */
export function partition<T>(items: readonly T[], predicate: (item: T) => boolean): [T[], T[]] {
    const pass: T[] = [];
    const fail: T[] = [];
    for (const item of items) (predicate(item) ? pass : fail).push(item);
    return [pass, fail];
}

/** Suma el número que devuelva `fn` para cada elemento. */
export function sumBy<T>(items: readonly T[], fn: (item: T) => number): number {
    return items.reduce((total, item) => total + fn(item), 0);
}

/** Parte un array en trozos de `size`. El último puede ser más corto. */
export function chunk<T>(items: readonly T[], size: number): T[][] {
    if (size < 1) throw new RangeError("chunk: size must be at least 1");
    const out: T[][] = [];
    for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
    return out;
}
