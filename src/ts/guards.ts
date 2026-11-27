/**
 * Guardas pragmáticas. No son un validador de esquemas — para eso está tu
 * Zod — son los chequeos sueltos que aparecen en cada proyecto y que cada
 * quien escribe con una regex distinta (y a veces mal).
 */

/**
 * ¿Parece un email válido? Chequeo pragmático, no el RFC completo: un `@`,
 * un dominio con punto y TLD de 2+ letras, sin espacios, máximo 254
 * caracteres. Rechaza lo obviamente roto; la verificación de verdad es
 * mandar un correo y que llegue.
 */
export function isEmail(value: string): boolean {
    if (value.length === 0 || value.length > 254) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

/** ¿Es una URL parseable? Por defecto solo http/https; pasa protocolos extra si los aceptas. */
export function isUrl(value: string, protocols: string[] = ["http:", "https:"]): boolean {
    try {
        return protocols.includes(new URL(value).protocol);
    } catch {
        return false;
    }
}

/** ¿Es un UUID (cualquier versión)? */
export function isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

/**
 * ¿Está vacío? `null`/`undefined`, string vacío o solo espacios, array,
 * Map o Set sin elementos, y objeto sin claves cuentan como vacío.
 * Los números y booleanos nunca están vacíos: `0` y `false` son datos.
 */
export function isEmpty(value: unknown): boolean {
    if (value === null || value === undefined) return true;
    if (typeof value === "string") return value.trim().length === 0;
    if (Array.isArray(value)) return value.length === 0;
    if (value instanceof Map || value instanceof Set) return value.size === 0;
    if (typeof value === "object") return Object.keys(value).length === 0;
    return false;
}
