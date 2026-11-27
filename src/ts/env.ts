type EnvSource = Record<string, string | undefined>;

// Vía globalThis para no exigir @types/node a quien consuma la librería.
const defaultSource = (): EnvSource => {
    const proc = (globalThis as { process?: { env?: EnvSource } }).process;
    return proc?.env ?? {};
};

/**
 * Lee variables de entorno sin el `process.env.X!` con los dedos cruzados.
 * La fuente es inyectable — en tests pasas un objeto, en producción sale de
 * `process.env` — y cada lector tiene su comportamiento ante un valor
 * ausente o inválido escrito en el nombre: `getEnv` devuelve el fallback,
 * `requireEnv` **lanza**, porque una API key ausente debe romper el arranque,
 * no el primer request.
 */

export function getEnv(name: string, fallback?: string, source: EnvSource = defaultSource()): string | undefined {
    const value = source[name];
    return value === undefined || value === "" ? fallback : value;
}

export function requireEnv(name: string, source: EnvSource = defaultSource()): string {
    const value = getEnv(name, undefined, source);
    if (value === undefined) throw new Error(`env: missing required environment variable ${name}`);
    return value;
}

const TRUE_VALUES = new Set(["true", "1", "yes", "on"]);
const FALSE_VALUES = new Set(["false", "0", "no", "off"]);

/** `"true" | "1" | "yes" | "on"` → true; `"false" | "0" | "no" | "off"` → false; otra cosa o ausente → el fallback. */
export function envBool(name: string, fallback = false, source: EnvSource = defaultSource()): boolean {
    const raw = getEnv(name, undefined, source);
    if (raw === undefined) return fallback;
    const normalized = raw.trim().toLowerCase();
    if (TRUE_VALUES.has(normalized)) return true;
    if (FALSE_VALUES.has(normalized)) return false;
    return fallback;
}

/** Parsea un número de entorno. Ausente o no numérico → el fallback. */
export function envNumber(name: string, fallback: number, source: EnvSource = defaultSource()): number {
    const raw = getEnv(name, undefined, source);
    if (raw === undefined) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
}

/** Parsea un entero de entorno (puertos, límites). Ausente o no entero → el fallback. */
export function envInt(name: string, fallback: number, source: EnvSource = defaultSource()): number {
    const value = envNumber(name, Number.NaN, source);
    return Number.isInteger(value) ? value : fallback;
}
