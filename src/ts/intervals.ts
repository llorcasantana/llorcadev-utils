/**
 * Álgebra de intervalos de tiempo: solapamientos, fusión y huecos libres.
 * Es la lógica que todo sistema de reservas, calendarios o disponibilidad
 * reescribe a mano — y donde siempre se cuela un off-by-one.
 *
 * Los extremos pueden ser `Date` o timestamps en ms. Un intervalo es
 * semiabierto [start, end): uno que termina a las 10:00 y otro que empieza
 * a las 10:00 NO se solapan.
 */

export type TimePoint = Date | number;

export interface Interval {
    start: TimePoint;
    end: TimePoint;
}

export interface NormalizedInterval {
    start: number;
    end: number;
}

const toMs = (t: TimePoint): number => (t instanceof Date ? t.getTime() : t);

export function normalizeInterval(interval: Interval): NormalizedInterval {
    const start = toMs(interval.start);
    const end = toMs(interval.end);
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
        throw new TypeError("intervals: start and end must be valid dates or timestamps");
    }
    if (end <= start) {
        throw new RangeError("intervals: end must be after start");
    }
    return { start, end };
}

/** ¿Se solapan dos intervalos? Los extremos que se tocan no cuentan como solape. */
export function overlaps(a: Interval, b: Interval): boolean {
    const x = normalizeInterval(a);
    const y = normalizeInterval(b);
    return x.start < y.end && y.start < x.end;
}

/** Cuántos milisegundos comparten dos intervalos (0 si no se solapan). */
export function overlapMs(a: Interval, b: Interval): number {
    const x = normalizeInterval(a);
    const y = normalizeInterval(b);
    return Math.max(0, Math.min(x.end, y.end) - Math.max(x.start, y.start));
}

/**
 * Fusiona los intervalos que se solapan o se tocan, y los devuelve
 * ordenados y disjuntos. La entrada no se modifica.
 */
export function mergeIntervals(intervals: Interval[]): NormalizedInterval[] {
    const sorted = intervals
        .map(normalizeInterval)
        .sort((a, b) => a.start - b.start || a.end - b.end);
    const merged: NormalizedInterval[] = [];
    for (const current of sorted) {
        const last = merged[merged.length - 1];
        if (last && current.start <= last.end) {
            last.end = Math.max(last.end, current.end);
        } else {
            merged.push({ ...current });
        }
    }
    return merged;
}

/**
 * Los huecos libres dentro de una ventana, dado lo ocupado.
 * Con `minDurationMs`, descarta huecos más cortos que eso.
 *
 * ```ts
 * // Ventana 9:00–17:00, ocupado 10:00–11:00 → huecos 9:00–10:00 y 11:00–17:00
 * findFreeSlots(busy, dayStart, dayEnd)
 * ```
 */
export function findFreeSlots(
    busy: Interval[],
    windowStart: TimePoint,
    windowEnd: TimePoint,
    minDurationMs = 0,
): NormalizedInterval[] {
    const start = toMs(windowStart);
    const end = toMs(windowEnd);
    if (end <= start) throw new RangeError("intervals: window end must be after window start");
    const merged = mergeIntervals(busy);
    const free: NormalizedInterval[] = [];
    let cursor = start;
    for (const block of merged) {
        if (block.end <= start || block.start >= end) continue;
        const blockStart = Math.max(block.start, start);
        const blockEnd = Math.min(block.end, end);
        if (blockStart > cursor) free.push({ start: cursor, end: blockStart });
        cursor = Math.max(cursor, blockEnd);
    }
    if (cursor < end) free.push({ start: cursor, end });
    return free.filter((slot) => slot.end - slot.start >= minDurationMs);
}

/** ¿Cabe [start, end) sin chocar con nada de lo ocupado? */
export function isFree(busy: Interval[], start: TimePoint, end: TimePoint): boolean {
    const candidate = normalizeInterval({ start, end });
    return !busy.some((block) => overlaps(block, candidate));
}
