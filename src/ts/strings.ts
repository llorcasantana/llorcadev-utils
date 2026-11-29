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

/**
 * Parte un texto en palabras: quita acentos, separa por espacios, guiones,
 * guiones bajos y fronteras camelCase. La base de los conversores de caso,
 * para que `"camisetaNiño grande"` y `"camiseta-niño_grande"` sean las
 * mismas tres palabras.
 */
const splitWords = (text: string): string[] =>
    text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
        .split(/[^a-zA-Z0-9]+/)
        .filter(Boolean)
        .map((w) => w.toLowerCase());

/** `"nombre de usuario"` / `"nombre_de-usuario"` → `"nombreDeUsuario"`. */
export function camelCase(text: string): string {
    return splitWords(text)
        .map((word, i) => (i === 0 ? word : word[0].toUpperCase() + word.slice(1)))
        .join("");
}

/** `"nombre de usuario"` → `"NombreDeUsuario"`. */
export function pascalCase(text: string): string {
    return splitWords(text)
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join("");
}

/** `"nombreDeUsuario"` / `"nombre de usuario"` → `"nombre-de-usuario"`. */
export function kebabCase(text: string): string {
    return splitWords(text).join("-");
}

/** `"nombreDeUsuario"` → `"nombre_de_usuario"`. */
export function snakeCase(text: string): string {
    return splitWords(text).join("_");
}
