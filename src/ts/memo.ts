export interface MemoizeOptions<A extends unknown[]> {
    /** Milisegundos que vive cada entrada. Sin él, las entradas no caducan. */
    ttlMs?: number;
    /** Máximo de entradas; al pasar, sale la más antigua. Sin él, sin límite. */
    maxSize?: number;
    /** Cómo se construye la clave desde los argumentos. Por defecto, JSON.stringify de los argumentos. */
    keyFn?: (...args: A) => string;
}

export interface Memoized<A extends unknown[], R> {
    (...args: A): R;
    /** Vacía la caché. */
    clear: () => void;
    /** Cuántas entradas hay ahora mismo. */
    size: () => number;
}

/**
 * Memoiza una función síncrona: mismos argumentos, mismo resultado, sin
 * recalcular. Con TTL opcional para datos que envejecen y con tope de
 * tamaño para que una caché sin límite no se coma la memoria del proceso.
 *
 * Ojo: la clave por defecto es `JSON.stringify(args)` — sirve para
 * primitivos y objetos planos con orden de claves estable. Para otra
 * cosa, pasa tu `keyFn`.
 */
export function memoize<A extends unknown[], R>(
    fn: (...args: A) => R,
    options: MemoizeOptions<A> = {},
): Memoized<A, R> {
    const { ttlMs, maxSize, keyFn = (...args: A) => JSON.stringify(args) } = options;
    const cache = new Map<string, { value: R; at: number }>();

    const memoized = ((...args: A) => {
        const key = keyFn(...args);
        const hit = cache.get(key);
        if (hit && (ttlMs === undefined || Date.now() - hit.at < ttlMs)) return hit.value;
        const value = fn(...args);
        cache.set(key, { value, at: Date.now() });
        if (maxSize !== undefined) {
            while (cache.size > maxSize) {
                const oldest = cache.keys().next().value as string;
                cache.delete(oldest);
            }
        }
        return value;
    }) as Memoized<A, R>;

    memoized.clear = () => cache.clear();
    memoized.size = () => cache.size;
    return memoized;
}

/**
 * Envuelve una función para que solo corra la primera vez; las demás
 * llamadas devuelven el resultado de aquella. Para inicializaciones
 * perezosas que no deben repetirse.
 */
export function once<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
    let called = false;
    let result: R;
    return (...args: A) => {
        if (!called) {
            called = true;
            result = fn(...args);
        }
        return result;
    };
}
