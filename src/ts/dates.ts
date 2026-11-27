/**
 * Fechas de calendario de verdad: días laborables y tiempo relativo.
 * La lógica de días laborables trabaja sobre el calendario LOCAL de las
 * fechas que pases (getDay/getDate), no sobre UTC.
 */

const dayKey = (d: Date): string =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const toHolidaySet = (holidays?: Iterable<Date | string>): Set<string> =>
    new Set(
        [...(holidays ?? [])].map((h) => (typeof h === "string" ? h : dayKey(h))),
    );

/** ¿Es laborable? Sábado y domingo no; los festivos que pases, tampoco. */
export function isBusinessDay(date: Date, holidays?: Iterable<Date | string>): boolean {
    const day = date.getDay();
    if (day === 0 || day === 6) return false;
    return !toHolidaySet(holidays).has(dayKey(date));
}

/**
 * Suma días laborables a una fecha, saltando fines de semana y festivos.
 * Con `n` negativo, resta. La hora del día se conserva.
 *
 * ```ts
 * // Viernes 2 de enero de 2026 + 1 laborable = lunes 5
 * addBusinessDays(new Date(2026, 0, 2), 1)
 * ```
 */
export function addBusinessDays(date: Date, n: number, holidays?: Iterable<Date | string>): Date {
    const holidaySet = toHolidaySet(holidays);
    const result = new Date(date);
    const step = n >= 0 ? 1 : -1;
    let remaining = Math.abs(Math.trunc(n));
    while (remaining > 0) {
        result.setDate(result.getDate() + step);
        const day = result.getDay();
        if (day !== 0 && day !== 6 && !holidaySet.has(dayKey(result))) remaining--;
    }
    return result;
}

/**
 * Días laborables entre dos fechas (sin contar el día inicial, contando el
 * final si es laborable). Negativo si `to` va antes que `from`.
 */
export function businessDaysBetween(from: Date, to: Date, holidays?: Iterable<Date | string>): number {
    if (to.getTime() === from.getTime()) return 0;
    const sign = to > from ? 1 : -1;
    const holidaySet = toHolidaySet(holidays);
    const cursor = new Date(from);
    let count = 0;
    while (sign > 0 ? cursor < to : cursor > to) {
        cursor.setDate(cursor.getDate() + sign);
        const day = cursor.getDay();
        if (day !== 0 && day !== 6 && !holidaySet.has(dayKey(cursor))) count++;
    }
    return sign * count;
}

const UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 365 * 24 * 3600],
    ["month", 30 * 24 * 3600],
    ["week", 7 * 24 * 3600],
    ["day", 24 * 3600],
    ["hour", 3600],
    ["minute", 60],
    ["second", 1],
];

/**
 * Tiempo relativo localizado con `Intl.RelativeTimeFormat`:
 * `timeAgo(haceTresHoras)` → `"hace 3 horas"`; en inglés, `"3 hours ago"`.
 * Las fechas futuras también funcionan, y con `numeric: "auto"` Intl usa
 * las formas especiales de cada idioma: +2 días en español es `"pasado mañana"`.
 */
export function timeAgo(date: Date, locale = "es", now: Date = new Date()): string {
    const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
    const abs = Math.abs(seconds);
    const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    for (const [unit, unitSeconds] of UNITS) {
        if (abs >= unitSeconds || unit === "second") {
            return formatter.format(Math.round(seconds / unitSeconds), unit);
        }
    }
    return formatter.format(0, "second");
}
