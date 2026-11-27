const getCrypto = (): Crypto => {
    const c = (globalThis as { crypto?: Crypto }).crypto;
    if (!c?.getRandomValues) throw new Error("ids: Web Crypto API is not available in this environment");
    return c;
};

/**
 * Un UUID v4 usando Web Crypto. No reinventa `crypto.randomUUID` cuando
 * existe; el camino manual es para entornos donde no está.
 */
export function uid(): string {
    const c = getCrypto();
    if (typeof c.randomUUID === "function") return c.randomUUID();
    const bytes = c.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // versión 4
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // variante
    const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const DEFAULT_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/**
 * ID corto aleatorio, sin sesgo: los bytes que romperían la uniformidad se
 * descartan (rejection sampling), no se hace un simple `%` sobre un rango
 * que no divide exacto — ese es el bug silencioso de casi todos los
 * generadores caseros de IDs.
 *
 * ```ts
 * shortId()        // "kQ3x9Pm2Za" (10 caracteres)
 * shortId(6)       // "a4F9kQ"
 * shortId(8, "0123456789") // solo dígitos
 * ```
 */
export function shortId(length = 10, alphabet = DEFAULT_ALPHABET): string {
    if (length < 1) throw new RangeError("shortId: length must be at least 1");
    if (alphabet.length < 2 || alphabet.length > 256) {
        throw new RangeError("shortId: alphabet must have between 2 and 256 characters");
    }
    const c = getCrypto();
    // Mayor múltiplo de alphabet.length que cabe en un byte: los bytes por
    // encima se rechazan para que cada carácter sea equiprobable.
    const limit = Math.floor(256 / alphabet.length) * alphabet.length;
    let out = "";
    while (out.length < length) {
        const bytes = c.getRandomValues(new Uint8Array(length - out.length + 4));
        for (const byte of bytes) {
            if (byte >= limit) continue;
            out += alphabet[byte % alphabet.length];
            if (out.length === length) break;
        }
    }
    return out;
}
