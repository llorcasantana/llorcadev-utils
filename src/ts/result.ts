/**
 * Manejo de errores sin excepciones volando por el aire: un `Result` es un
 * valor que o trae el dato o trae el error, y el compilador te obliga a
 * mirar cuál de los dos es antes de usarlo.
 */
export type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E };

export function ok<T>(value: T): Result<T, never> {
    return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
    return { ok: false, error };
}

export function isOk<T, E>(result: Result<T, E>): result is { ok: true; value: T } {
    return result.ok;
}

export function isErr<T, E>(result: Result<T, E>): result is { ok: false; error: E } {
    return !result.ok;
}

/** Ejecuta una función síncrona y captura lo que lance como `err`. */
export function tryCatch<T>(fn: () => T): Result<T, Error> {
    try {
        return ok(fn());
    } catch (error) {
        return err(error instanceof Error ? error : new Error(String(error)));
    }
}

/** Lo mismo para funciones async: la promesa nunca rechaza, devuelve Result. */
export async function tryCatchAsync<T>(fn: () => Promise<T>): Promise<Result<T, Error>> {
    try {
        return ok(await fn());
    } catch (error) {
        return err(error instanceof Error ? error : new Error(String(error)));
    }
}

/** El valor si es ok; si es err, el fallback. */
export function unwrapOr<T, E>(result: Result<T, E>, fallback: T): T {
    return result.ok ? result.value : fallback;
}

/** Error que lanza `assert`. */
export class AssertionError extends Error {
    constructor(message = "Assertion failed") {
        super(message);
        this.name = "AssertionError";
    }
}

/**
 * Afirma una condición y, de paso, **estrecha el tipo**: después de
 * `assert(user !== null)` o `assert(user)`, TypeScript sabe que `user`
 * existe. Si la condición es falsa, lanza `AssertionError`.
 */
export function assert(condition: unknown, message?: string): asserts condition {
    if (!condition) throw new AssertionError(message);
}

/** Afirma que un valor no es null ni undefined, y lo devuelve ya estrechado. */
export function assertDefined<T>(value: T | null | undefined, message?: string): T {
    if (value === null || value === undefined) {
        throw new AssertionError(message ?? "Expected a defined value");
    }
    return value;
}
