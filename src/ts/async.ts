/** Error que lanza `timeout` cuando se agota el tiempo. */
export class TimeoutError extends Error {
    constructor(message = "Operation timed out") {
        super(message);
        this.name = "TimeoutError";
    }
}

/**
 * Pone un límite de tiempo a una promesa. Si se agota, rechaza con
 * `TimeoutError`. Ojo: la operación original no se cancela (JavaScript no
 * puede cancelar una promesa ajena); simplemente dejas de esperarla.
 *
 * ```ts
 * const data = await timeout(fetchJson(url), 3000);
 * ```
 */
export async function timeout<T>(promise: Promise<T>, ms: number, message?: string): Promise<T> {
    if (ms <= 0) throw new RangeError("timeout: ms must be more than 0");
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        return await Promise.race([
            promise,
            new Promise<never>((_, reject) => {
                timer = setTimeout(() => reject(new TimeoutError(message ?? `Timed out after ${ms}ms`)), ms);
            }),
        ]);
    } finally {
        if (timer) clearTimeout(timer);
    }
}

/**
 * Como `Promise.all(items.map(fn))`, pero con un máximo de tareas en vuelo
 * a la vez. El orden del resultado es el de la entrada, aunque las tareas
 * terminen desordenadas. Si una tarea rechaza, la promesa rechaza con ese
 * error (las demás pueden seguir corriendo en segundo plano).
 *
 * Es la pieza que hace falta para procesar 500 imágenes sin abrir 500
 * conexiones a la vez — ni ir de una en una.
 *
 * ```ts
 * const thumbs = await mapLimit(files, 4, (file) => makeThumb(file));
 * ```
 */
export async function mapLimit<T, R>(
    items: readonly T[],
    limit: number,
    fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
    if (limit < 1) throw new RangeError("mapLimit: limit must be at least 1");
    const results = new Array<R>(items.length);
    let nextIndex = 0;
    const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (nextIndex < items.length) {
            const index = nextIndex++;
            results[index] = await fn(items[index], index);
        }
    });
    await Promise.all(workers);
    return results;
}

export interface WaitForOptions {
    /** Tiempo máximo total esperando. Por defecto 5000ms. */
    timeoutMs?: number;
    /** Cada cuánto se comprueba la condición. Por defecto 50ms. */
    intervalMs?: number;
}

/**
 * Espera a que una condición sea verdadera, comprobándola cada
 * `intervalMs`. La condición puede ser síncrona o async. Si se agota
 * `timeoutMs`, lanza `TimeoutError`. El clásico "espera a que el servidor
 * responda / el archivo exista / el job termine" sin bucles a mano.
 */
export async function waitFor(
    condition: () => boolean | Promise<boolean>,
    options: WaitForOptions = {},
): Promise<void> {
    const { timeoutMs = 5000, intervalMs = 50 } = options;
    const deadline = Date.now() + timeoutMs;
    for (;;) {
        if (await condition()) return;
        if (Date.now() >= deadline) {
            throw new TimeoutError(`waitFor: condition not met within ${timeoutMs}ms`);
        }
        await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
}
