/**
 * Dinero exacto, en unidades menores (centavos) enteras.
 *
 * JavaScript no tiene tipo decimal: `0.1 + 0.2 !== 0.3`. La forma fiable de
 * trabajar con dinero es guardar enteros de la unidad menor y formatear solo
 * al mostrar. Este módulo hace eso, y además impide por tipos —y en runtime—
 * mezclar monedas distintas.
 */

export interface Money {
    /** Importe en la unidad menor: 1999 = $19.99. Siempre entero. */
    readonly cents: number;
    /** Código ISO 4217, en mayúsculas: "USD", "EUR", "JPY"… */
    readonly currency: string;
}

/** Monedas sin decimales según ISO 4217. */
const ZERO_DECIMAL = new Set(["JPY", "KRW", "VND", "CLP", "ISK", "UGX", "PYG"]);
/** Monedas con tres decimales según ISO 4217. */
const THREE_DECIMAL = new Set(["KWD", "BHD", "OMR", "JOD", "TND", "LYD", "IQD"]);

/** Cuántos decimales usa una moneda: JPY 0, KWD 3, casi todas las demás 2. */
export function currencyExponent(currency: string): number {
    const code = currency.toUpperCase();
    if (ZERO_DECIMAL.has(code)) return 0;
    if (THREE_DECIMAL.has(code)) return 3;
    return 2;
}

function assertIntegerCents(cents: number): void {
    if (!Number.isInteger(cents)) {
        throw new TypeError(`money: cents must be an integer, got ${cents}`);
    }
}

function assertSameCurrency(a: Money, b: Money): void {
    if (a.currency !== b.currency) {
        throw new TypeError(`money: cannot mix ${a.currency} with ${b.currency}`);
    }
}

/** Crea un Money desde centavos enteros: `fromCents(1999, "USD")` = $19.99. */
export function fromCents(cents: number, currency = "USD"): Money {
    assertIntegerCents(cents);
    return { cents, currency: currency.toUpperCase() };
}

/**
 * Crea un Money desde un importe decimal, **como string** para no arrastrar
 * el error binario de los floats: `money("19.99", "USD")`.
 * Un number se acepta, pero se convierte por su representación decimal corta
 * y se redondea al decimal de la moneda; para importes exactos, usa string.
 */
export function money(amount: string | number, currency = "USD"): Money {
    const code = currency.toUpperCase();
    const exp = currencyExponent(code);
    const text = typeof amount === "number" ? String(amount) : amount.trim();
    const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text);
    if (!match) throw new TypeError(`money: invalid amount "${amount}"`);
    const [, sign, whole, frac = ""] = match;
    const padded = (frac + "0".repeat(exp)).slice(0, exp);
    const extra = frac.slice(exp);
    let cents = Number(whole) * 10 ** exp + (padded ? Number(padded) : 0);
    // Redondeo half-up si el importe trae más decimales que la moneda.
    if (extra && Number(extra[0]) >= 5) cents += 1;
    return { cents: sign === "-" ? -cents : cents, currency: code };
}

export function addMoney(a: Money, b: Money): Money {
    assertSameCurrency(a, b);
    return { cents: a.cents + b.cents, currency: a.currency };
}

export function subtractMoney(a: Money, b: Money): Money {
    assertSameCurrency(a, b);
    return { cents: a.cents - b.cents, currency: a.currency };
}

export function sumMoney(items: Money[], currency = "USD"): Money {
    let total = fromCents(0, currency);
    for (const item of items) total = addMoney(total, item);
    return total;
}

export type RoundingMode = "half-up" | "half-even" | "down" | "up";

/** Multiplica por un factor (impuestos, descuentos) con redondeo explícito. */
export function multiplyMoney(m: Money, factor: number, rounding: RoundingMode = "half-up"): Money {
    const raw = m.cents * factor;
    const floor = Math.floor(raw);
    const diff = raw - floor;
    let cents: number;
    switch (rounding) {
        case "down":
            cents = floor;
            break;
        case "up":
            cents = diff === 0 ? floor : floor + 1;
            break;
        case "half-even":
            cents = diff > 0.5 ? floor + 1 : diff < 0.5 ? floor : floor % 2 === 0 ? floor : floor + 1;
            break;
        default: // half-up
            cents = diff >= 0.5 ? floor + 1 : floor;
    }
    // Para negativos, half-up/down se interpretan sobre el valor absoluto.
    if (m.cents < 0 && factor > 0 && rounding !== "half-even") {
        const abs = multiplyMoney({ cents: -m.cents, currency: m.currency }, factor, rounding);
        return { cents: -abs.cents, currency: m.currency };
    }
    return { cents, currency: m.currency };
}

/**
 * Reparte un importe en partes que **suman exactamente el total** — nunca se
 * pierde ni se inventa un centavo. Con un número, reparte a partes iguales;
 * con un array, reparte proporcional a esos pesos. El resto se distribuye
 * de uno en uno a las primeras partes (método del resto mayor).
 *
 * ```ts
 * splitMoney(money("100.00"), 3) // $33.34, $33.33, $33.33 — suma 100.00
 * ```
 */
export function splitMoney(m: Money, parts: number | number[]): Money[] {
    const weights = typeof parts === "number" ? Array(parts).fill(1) : parts;
    if (weights.length === 0) throw new RangeError("splitMoney: need at least one part");
    if (weights.some((w) => w < 0) || weights.reduce((a, b) => a + b, 0) <= 0) {
        throw new RangeError("splitMoney: weights must be >= 0 and sum to more than 0");
    }
    const sign = m.cents < 0 ? -1 : 1;
    const total = Math.abs(m.cents);
    const weightSum = weights.reduce((a, b) => a + b, 0);
    const exact = weights.map((w) => (total * w) / weightSum);
    const result = exact.map((v) => Math.floor(v));
    let remainder = total - result.reduce((a, b) => a + b, 0);
    const byFraction = exact
        .map((v, i) => ({ i, frac: v - Math.floor(v) }))
        .sort((a, b) => b.frac - a.frac);
    for (let k = 0; remainder > 0; k++, remainder--) {
        result[byFraction[k % byFraction.length].i] += 1;
    }
    return result.map((cents) => ({ cents: sign * cents, currency: m.currency }));
}

/** Compara dos importes de la misma moneda: -1, 0 o 1. */
export function compareMoney(a: Money, b: Money): number {
    assertSameCurrency(a, b);
    return a.cents < b.cents ? -1 : a.cents > b.cents ? 1 : 0;
}

export const isZeroMoney = (m: Money): boolean => m.cents === 0;
export const isNegativeMoney = (m: Money): boolean => m.cents < 0;

/** Formatea para mostrar, con Intl: `formatMoney(money("19.99"), "en-US")` → "$19.99". */
export function formatMoney(m: Money, locale = "en-US"): string {
    const exp = currencyExponent(m.currency);
    return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: m.currency,
        minimumFractionDigits: exp,
        maximumFractionDigits: exp,
    }).format(m.cents / 10 ** exp);
}
