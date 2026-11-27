/**
 * Corta un texto a `maxLength` caracteres contando el sufijo, sin partir
 * palabras si se puede: `truncate("una frase muy larga", 9)` → `"una…"`.
 */
export function truncate(text: string, maxLength: number, suffix = "…"): string {
    if (maxLength < 0) throw new RangeError("truncate: maxLength must be >= 0");
    if (text.length <= maxLength) return text;
    if (maxLength <= suffix.length) return suffix.slice(0, maxLength);
    const cut = text.slice(0, maxLength - suffix.length);
    const lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd() + suffix;
}

/** Primera letra en mayúscula, el resto tal cual: `"hola"` → `"Hola"`. */
export function capitalize(text: string): string {
    return text.length === 0 ? text : text[0].toUpperCase() + text.slice(1);
}

/** Iniciales para avatares: `"José Llorca Santana"` → `"JL"` (máximo 2, por defecto). */
export function initials(name: string, max = 2): string {
    return name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, max)
        .map((part) => part[0]!.toUpperCase())
        .join("");
}

/**
 * Cantidad + sustantivo con el plural hecho: para los textos de interfaz
 * que siempre quedan mal con un `(s)` a mano.
 *
 * ```ts
 * pluralize(1, "producto")            // "1 producto"
 * pluralize(3, "producto")            // "3 productos"
 * pluralize(2, "mes", "meses")        // "2 meses"
 * pluralize(0, "producto")            // "0 productos"
 * ```
 *
 * Sin forma plural explícita aplica la regla simple del español:
 * termina en vocal → `+s`; en consonante → `+es`.
 */
export function pluralize(count: number, singular: string, plural?: string): string {
    if (count === 1) return `${count} ${singular}`;
    const form =
        plural ?? (/[aeiouáéíóú]$/i.test(singular) ? `${singular}s` : `${singular}es`);
    return `${count} ${form}`;
}
