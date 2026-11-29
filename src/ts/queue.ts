export interface Queue {
    /**
     * Encola una tarea y devuelve una promesa con SU resultado: la tarea
     * corre cuando le toca según la concurrencia, pero quien la añadió
     * recibe su valor o su error como si la hubiera llamado directamente.
     */
    add<T>(task: () => Promise<T>): Promise<T>;
    /** Promesa que se resuelve cuando no queda nada encolado ni corriendo. */
    onIdle(): Promise<void>;
    /** Tareas esperando turno. */
    size(): number;
    /** Tareas corriendo ahora mismo. */
    running(): number;
}

/**
 * Una cola de tareas async con concurrencia limitada, a la que se puede
 * seguir añadiendo trabajo mientras procesa — la diferencia con `mapLimit`,
 * que trabaja sobre una lista cerrada. Para importaciones, envíos por
 * lotes, sincronizaciones: todo lo que llega en chorro pero debe salir
 * a cuentagotas.
 *
 * ```ts
 * const queue = createQueue(3);
 * const saved = queue.add(() => saveRecord(r)); // corre con máximo 3 a la vez
 * await queue.onIdle();                          // todo terminado
 * ```
 */
export function createQueue(concurrency = 1): Queue {
    if (concurrency < 1) throw new RangeError("createQueue: concurrency must be at least 1");
    const waiting: Array<() => void> = [];
    const idleWaiters: Array<() => void> = [];
    let runningCount = 0;

    const notifyIdle = () => {
        if (waiting.length === 0 && runningCount === 0) {
            for (const resolve of idleWaiters.splice(0)) resolve();
        }
    };

    const pump = () => {
        while (runningCount < concurrency && waiting.length > 0) {
            const start = waiting.shift()!;
            runningCount++;
            start();
        }
        notifyIdle();
    };

    return {
        add<T>(task: () => Promise<T>): Promise<T> {
            return new Promise<T>((resolve, reject) => {
                waiting.push(() => {
                    task().then(
                        (value) => {
                            runningCount--;
                            resolve(value);
                            pump();
                        },
                        (error) => {
                            runningCount--;
                            reject(error);
                            pump();
                        },
                    );
                });
                pump();
            });
        },
        onIdle(): Promise<void> {
            if (waiting.length === 0 && runningCount === 0) return Promise.resolve();
            return new Promise<void>((resolve) => idleWaiters.push(resolve));
        },
        size: () => waiting.length,
        running: () => runningCount,
    };
}
