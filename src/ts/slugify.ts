export interface SlugifyOptions {
    /** Separador entre palabras. Por defecto "-". */
    separator?: string;
    /** Todo a minúsculas. Por defecto true. */
    lowercase?: boolean;
    /** Longitud máxima; corta en el último separador completo. */
    maxLength?: number;
}

/**
 * Convierte un texto en un slug válido para URL, quitando acentos y
 * caracteres especiales: `"Camiseta Niño ¡Oferta!"` → `"camiseta-nino-oferta"`.
 * Pensado para textos en español, donde `ñ` y las vocales acentuadas
 * rompen la mayoría de los slugify caseros.
 */
export function slugify(text: string, options: SlugifyOptions = {}): string {
    const { separator = "-", lowercase = true, maxLength } = options;
    let slug = text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // fuera diacríticos: á→a, ñ→n, ü→u
        .replace(/[^a-zA-Z0-9]+/g, separator)
        .replace(new RegExp(`^\\${separator}+|\\${separator}+$`, "g"), "");
    if (lowercase) slug = slug.toLowerCase();
    if (maxLength && slug.length > maxLength) {
        slug = slug.slice(0, maxLength);
        const lastSep = slug.lastIndexOf(separator);
        if (lastSep > 0) slug = slug.slice(0, lastSep);
    }
    return slug;
}
