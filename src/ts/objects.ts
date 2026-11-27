/** Copia con solo las claves pedidas. Los tipos se conservan. */
export function pick<T extends Record<string, any>, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> {
    const out = {} as Pick<T, K>;
    for (const key of keys) {
        if (key in obj) out[key] = obj[key];
    }
    return out;
}

/** Copia sin las claves pedidas. El original no se toca. */
export function omit<T extends Record<string, any>, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K> {
    const out = { ...obj } as Record<string, any>;
    for (const key of keys) delete out[key as string];
    return out as Omit<T, K>;
}

/**
 * Lee una ruta con puntos, con valor por defecto si algo no existe:
 * `get(order, "customer.address.city", "—")`. Los números indexan arrays:
 * `get(order, "items.0.name")`. Nunca lanza por un intermedio null/undefined.
 */
export function get<T = unknown>(obj: unknown, path: string, fallback?: T): T {
    let current: unknown = obj;
    for (const key of path.split(".")) {
        if (current === null || typeof current !== "object") return fallback as T;
        current = (current as Record<string, unknown>)[key];
    }
    return (current === undefined ? fallback : current) as T;
}

/**
 * Clon profundo con `structuredClone` (Node 17+ y navegadores modernos):
 * clona Date, Map, Set y objetos anidados, cosa que el truco de
 * JSON.parse(JSON.stringify(...)) pierde por el camino.
 */
export function deepClone<T>(value: T): T {
    if (typeof structuredClone === "function") return structuredClone(value);
    return JSON.parse(JSON.stringify(value)) as T;
}

/** ¿Es un objeto plano (creado con `{}` o `Object.create(null)`)? */
export function isPlainObject(value: unknown): value is Record<string, any> {
    return (
        value !== null &&
        typeof value === "object" &&
        (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)
    );
}
