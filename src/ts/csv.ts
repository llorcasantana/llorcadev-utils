export interface ToCsvOptions {
    /** Columnas y su orden. Por defecto, las claves de la primera fila. */
    columns?: string[];
    /** Separador. Por defecto "," (para Excel en español suele ser ";"). */
    delimiter?: string;
    /** Incluir la fila de cabecera. Por defecto true. */
    header?: boolean;
}

type CsvValue = string | number | boolean | Date | null | undefined;

const escapeCell = (value: CsvValue, delimiter: string): string => {
    if (value === null || value === undefined) return "";
    const text = value instanceof Date ? value.toISOString() : String(value);
    return text.includes(delimiter) || text.includes('"') || text.includes("\n") || text.includes("\r")
        ? `"${text.replace(/"/g, '""')}"`
        : text;
};

/**
 * Objetos a CSV, con el escapado bien hecho: comas, comillas (se duplican)
 * y saltos de línea dentro de un campo van entrecomillados, como manda
 * RFC 4180. Para exportar pedidos, clientes o cualquier listado.
 *
 * ```ts
 * toCsv([{ name: "Ana, la grande", age: 30 }])
 * // 'name,age\n"Ana, la grande",30'
 * ```
 */
export function toCsv(rows: Array<Record<string, CsvValue>>, options: ToCsvOptions = {}): string {
    const { delimiter = ",", header = true } = options;
    const columns = options.columns ?? (rows.length > 0 ? Object.keys(rows[0]) : []);
    const lines: string[] = [];
    if (header) lines.push(columns.map((c) => escapeCell(c, delimiter)).join(delimiter));
    for (const row of rows) {
        lines.push(columns.map((c) => escapeCell(row[c], delimiter)).join(delimiter));
    }
    return lines.join("\n");
}

/**
 * CSV a array de objetos, usando la primera fila como claves. Entiende
 * campos entrecomillados con comas, comillas duplicadas y saltos de línea
 * dentro del campo. Todos los valores vuelven como string — CSV no tiene
 * tipos, y fingir que los adivina sería mentir.
 */
export function parseCsv(text: string, options: { delimiter?: string } = {}): Array<Record<string, string>> {
    const delimiter = options.delimiter ?? ",";
    const rows: string[][] = [];
    let row: string[] = [];
    let field = "";
    let inQuotes = false;
    const input = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

    const endField = () => {
        row.push(field);
        field = "";
    };
    const endRow = () => {
        endField();
        rows.push(row);
        row = [];
    };

    for (let i = 0; i < input.length; i++) {
        const ch = input[i];
        if (inQuotes) {
            if (ch === '"') {
                if (input[i + 1] === '"') {
                    field += '"';
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                field += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === delimiter) {
            endField();
        } else if (ch === "\n") {
            endRow();
        } else {
            field += ch;
        }
    }
    // Última fila, si el texto no termina en salto de línea.
    if (field !== "" || row.length > 0) endRow();

    const nonEmpty = rows.filter((r) => !(r.length === 1 && r[0] === ""));
    if (nonEmpty.length === 0) return [];
    const [headers, ...data] = nonEmpty;
    return data.map((values) => {
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => {
            obj[h] = values[i] ?? "";
        });
        return obj;
    });
}
