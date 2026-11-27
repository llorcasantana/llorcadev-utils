export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue | QueryValue[]>;

/**
 * Objeto a query string, sin el `?`. Salta `null`/`undefined`, repite la
 * clave para arrays y codifica como toca — la versión a mano con
 * `Object.entries().join("&")` siempre se olvida de algo de esto.
 *
 * ```ts
 * toQueryString({ q: "camiseta niño", page: 2, tag: ["new", "sale"], filter: undefined })
 * // "q=camiseta+ni%C3%B1o&page=2&tag=new&tag=sale"
 * ```
 */
export function toQueryString(params: QueryParams): string {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value === null || value === undefined) continue;
        const values = Array.isArray(value) ? value : [value];
        for (const v of values) {
            if (v === null || v === undefined) continue;
            search.append(key, String(v));
        }
    }
    return search.toString();
}

/**
 * Query string a objeto. Acepta el texto con o sin `?` inicial (y también
 * una URL completa: se queda con su parte de búsqueda). Una clave repetida
 * vuelve como array; una sola, como string. Los valores siempre son
 * strings — convierte números y booleanos al leerlos, con conocimiento.
 */
export function parseQuery(input: string): Record<string, string | string[]> {
    let search = input;
    const qIndex = search.indexOf("?");
    if (qIndex >= 0) search = search.slice(qIndex + 1);
    const hashIndex = search.indexOf("#");
    if (hashIndex >= 0) search = search.slice(0, hashIndex);
    const params = new URLSearchParams(search);
    const out: Record<string, string | string[]> = {};
    for (const key of new Set(params.keys())) {
        const values = params.getAll(key);
        out[key] = values.length === 1 ? values[0] : values;
    }
    return out;
}
