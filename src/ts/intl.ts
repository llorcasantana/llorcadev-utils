/**
 * Atajos sobre `Intl` para las tres cosas que cada interfaz formatea:
 * listas, fechas y números/dinero suelto. (Para dinero serio con tipos,
 * está el módulo `money`; esto es presentación rápida.)
 */

/**
 * Une una lista como se escribe en el idioma, con su conjunción y su coma
 * de Oxford según el locale: `formatList(["Ana", "Luis", "Zoe"], "es")` →
 * `"Ana, Luis y Zoe"`. Sin esto, todo el mundo acaba pegando con `join(", ")`
 * y un "y" a mano que falla con 1 o 2 elementos.
 */
// Intl.ListFormat no está en los tipos de algunas versiones de la lib de
// TypeScript aunque sí en los runtimes; se tipa aquí lo mínimo que se usa.
type ListFormatConstructor = new (
    locale: string,
    options: { style: "long"; type: "conjunction" | "disjunction" },
) => { format: (items: readonly string[]) => string };

export function formatList(
    items: readonly string[],
    locale = "en-US",
    type: "conjunction" | "disjunction" = "conjunction",
): string {
    const ListFormat = (Intl as unknown as { ListFormat: ListFormatConstructor }).ListFormat;
    return new ListFormat(locale, { style: "long", type }).format(items);
}

export type DatePreset = "short" | "long" | "dateTime" | "time";

const DATE_OPTIONS: Record<DatePreset, Intl.DateTimeFormatOptions> = {
    short: { dateStyle: "short" },
    long: { dateStyle: "long" },
    dateTime: { dateStyle: "medium", timeStyle: "short" },
    time: { timeStyle: "short" },
};

/** Fecha localizada con presets de sentido común: `"15 de junio de 2026"` en es con `long`. */
export function formatDate(date: Date, locale = "en-US", preset: DatePreset = "short"): string {
    return new Intl.DateTimeFormat(locale, DATE_OPTIONS[preset]).format(date);
}

/** Número localizado con opciones de Intl: separadores, decimales, porcentaje... */
export function formatNumber(
    value: number,
    locale = "en-US",
    options: Intl.NumberFormatOptions = {},
): string {
    return new Intl.NumberFormat(locale, options).format(value);
}

/**
 * Dinero para mostrar, sin la disciplina de tipos de `money`: formatea un
 * número como moneda localizada. `formatCurrency(19.99, "USD", "es")` →
 * `"19,99 US$"`. Para contabilidad de verdad, usa el módulo `money`.
 */
export function formatCurrency(amount: number, currency = "USD", locale = "en-US"): string {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
}
