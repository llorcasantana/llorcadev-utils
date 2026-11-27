/** Limita un número a un rango: `clamp(15, 0, 10)` → `10`. */
export function clamp(value: number, min: number, max: number): number {
    if (min > max) throw new RangeError("clamp: min must be <= max");
    return Math.min(max, Math.max(min, value));
}

/** Enteros de `start` a `end` (excluido), de `step` en `step`: `range(0, 5)` → `[0,1,2,3,4]`. */
export function range(start: number, end: number, step = 1): number[] {
    if (step === 0) throw new RangeError("range: step must not be 0");
    const out: number[] = [];
    if (step > 0) for (let v = start; v < end; v += step) out.push(v);
    else for (let v = start; v > end; v += step) out.push(v);
    return out;
}

/** Qué porcentaje es `part` de `total`. Con total 0 devuelve 0, no NaN. */
export function percent(part: number, total: number): number {
    return total === 0 ? 0 : (part / total) * 100;
}

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"];

/**
 * Bytes a texto legible, base 1024: `formatBytes(1536)` → `"1.5 KB"`.
 * El separador decimal sale del locale: en español, `"1,5 KB"`.
 * Para cuotas de almacenamiento, subidas y listados de archivos.
 */
export function formatBytes(bytes: number, locale = "en-US", decimals = 1): string {
    if (!Number.isFinite(bytes) || bytes < 0) throw new RangeError("formatBytes: bytes must be a finite number >= 0");
    if (bytes === 0) return "0 B";
    const unit = Math.min(BYTE_UNITS.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    const value = bytes / 1024 ** unit;
    const formatted = new Intl.NumberFormat(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: unit === 0 ? 0 : decimals,
    }).format(value);
    return `${formatted} ${BYTE_UNITS[unit]}`;
}

/** Número compacto localizado: `formatCompact(12500, "es")` → `"12,5 mil"`. */
export function formatCompact(value: number, locale = "en-US"): string {
    return new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(value);
}
