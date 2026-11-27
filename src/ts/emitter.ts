type Listener<Args extends unknown[]> = (...args: Args) => void;

export interface Emitter<Events extends Record<string, unknown[]>> {
    /** Suscribe un listener. Devuelve la función para desuscribirlo. */
    on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void;
    /** Suscribe un listener que se desuscribe solo tras la primera llamada. */
    once<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void;
    /** Quita un listener concreto, o todos los de un evento si no se pasa listener. */
    off<K extends keyof Events>(event: K, listener?: Listener<Events[K]>): void;
    /** Dispara el evento. Devuelve true si alguien escuchaba. Los listeners corren en orden de suscripción; si uno lanza, el error sube y los demás no corren. */
    emit<K extends keyof Events>(event: K, ...args: Events[K]): boolean;
    /** Cuántos listeners tiene un evento ahora mismo. */
    listenerCount<K extends keyof Events>(event: K): number;
}

/**
 * Un emisor de eventos mínimo y **tipado por el mapa de eventos**: el
 * compilador conoce los nombres y los argumentos de cada evento, así que
 * `emit("paid", "no-es-un-numero")` no compila si `paid` espera un número.
 *
 * ```ts
 * const bus = createEmitter<{ paid: [orderId: string, cents: number]; failed: [reason: string] }>();
 * bus.on("paid", (orderId, cents) => { /* orderId: string, cents: number *\/ });
 * bus.emit("paid", "ord_1", 1999);
 * ```
 */
export function createEmitter<Events extends Record<string, unknown[]>>(): Emitter<Events> {
    const listeners = new Map<keyof Events, Set<Listener<never>>>();

    const setFor = (event: keyof Events) => {
        let set = listeners.get(event);
        if (!set) {
            set = new Set();
            listeners.set(event, set);
        }
        return set;
    };

    const emitter: Emitter<Events> = {
        on(event, listener) {
            setFor(event).add(listener as Listener<never>);
            return () => emitter.off(event, listener);
        },
        once(event, listener) {
            const wrapper = ((...args: Events[typeof event]) => {
                emitter.off(event, wrapper as Listener<Events[typeof event]>);
                (listener as Listener<Events[typeof event]>)(...args);
            }) as Listener<Events[typeof event]>;
            return emitter.on(event, wrapper);
        },
        off(event, listener) {
            if (!listener) {
                listeners.delete(event);
                return;
            }
            listeners.get(event)?.delete(listener as Listener<never>);
        },
        emit(event, ...args) {
            const set = listeners.get(event);
            if (!set || set.size === 0) return false;
            // Copia: un listener puede desuscribirse (once) mientras emitimos.
            for (const listener of [...set]) {
                (listener as Listener<Events[typeof event]>)(...args);
            }
            return true;
        },
        listenerCount(event) {
            return listeners.get(event)?.size ?? 0;
        },
    };
    return emitter;
}
