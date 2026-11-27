/** Espera `ms` milisegundos. */
export const sleep = (ms: number): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, ms));

export interface RetryOptions {
    /** Intentos totales, contando el primero. Por defecto 3. */
    retries?: number;
    /** Espera antes del primer reintento, en ms. Por defecto 200. */
    baseDelayMs?: number;
    /** Tope de espera entre reintentos, en ms. Por defecto 5000. */
    maxDelayMs?: number;
    /** Multiplicador de la espera tras cada fallo. Por defecto 2. */
    factor?: number;
    /** Añade variación aleatoria a la espera, para que muchos clientes no reintenten a la vez. Por defecto true. */
    jitter?: boolean;
    /** Decide si un error merece reintento. Por defecto, todos. */
    shouldRetry?: (error: unknown, attempt: number) => boolean;
    /** Se llama antes de cada reintento, con el error y el número de intento que falló. */
    onRetry?: (error: unknown, attempt: number, delayMs: number) => void;
}

/**
 * Ejecuta una función asíncrona y la reintenta con backoff exponencial
 * (y jitter) cuando falla. Si se acaban los intentos, lanza el último error.
 *
 * ```ts
 * const data = await retry(() => fetchJson(url), { retries: 4 });
 * ```
 */
export async function retry<T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
    const {
        retries = 3,
        baseDelayMs = 200,
        maxDelayMs = 5000,
        factor = 2,
        jitter = true,
        shouldRetry = () => true,
        onRetry,
    } = options;

    if (retries < 1) throw new RangeError("retry: retries must be at least 1");

    let lastError: unknown;
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;
            if (attempt === retries || !shouldRetry(error, attempt)) throw error;
            const backoff = Math.min(maxDelayMs, baseDelayMs * factor ** (attempt - 1));
            const delay = jitter ? backoff / 2 + Math.random() * (backoff / 2) : backoff;
            onRetry?.(error, attempt, delay);
            await sleep(delay);
        }
    }
    // Inalcanzable: el bucle o devuelve o lanza. TS no lo deduce solo.
    throw lastError;
}

export interface Debounced<A extends unknown[]> {
    (...args: A): void;
    /** Descarta la llamada pendiente, si la hay. */
    cancel: () => void;
}

/**
 * Debounce clásico, tipado: la función solo corre cuando pasan `waitMs`
 * sin nuevas llamadas. Útil para buscadores, resize y autosave.
 */
export function debounce<A extends unknown[]>(
    fn: (...args: A) => void,
    waitMs: number,
): Debounced<A> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const debounced = (...args: A) => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => fn(...args), waitMs);
    };
    debounced.cancel = () => {
        if (timer) clearTimeout(timer);
        timer = undefined;
    };
    return debounced as Debounced<A>;
}
