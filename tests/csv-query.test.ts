import { describe, expect, it } from "vitest";
import { parseCsv, toCsv } from "../src/ts/csv";
import { parseQuery, toQueryString } from "../src/ts/query";

describe("toCsv", () => {
    it("escapes commas, quotes and newlines the RFC way", () => {
        const csv = toCsv([
            { name: "Ana, la grande", note: 'dijo "hola"\ny se fue', age: 30 },
            { name: "Luis", note: null, age: 25 },
        ]);
        expect(csv).toBe('name,note,age\n"Ana, la grande","dijo ""hola""\ny se fue",30\nLuis,,25');
    });

    it("respects columns, delimiter and header options", () => {
        expect(toCsv([{ a: 1, b: 2 }], { columns: ["b", "a"], delimiter: ";", header: false })).toBe("2;1");
        expect(toCsv([])).toBe("");
    });
});

describe("parseCsv", () => {
    it("round-trips what toCsv writes", () => {
        const rows = [
            { name: "Ana, la grande", note: 'dijo "hola"' },
            { name: "Luis", note: "sin nota" },
        ];
        expect(parseCsv(toCsv(rows))).toEqual(rows);
    });

    it("handles CRLF, trailing newline and empty input", () => {
        expect(parseCsv("a,b\r\n1,2\r\n")).toEqual([{ a: "1", b: "2" }]);
        expect(parseCsv("")).toEqual([]);
    });

    it("keeps values as strings and fills missing cells", () => {
        expect(parseCsv("a,b,c\n1,2")).toEqual([{ a: "1", b: "2", c: "" }]);
    });
});

describe("query strings", () => {
    it("toQueryString skips nullish, repeats arrays and encodes", () => {
        const qs = toQueryString({ q: "camiseta niño", page: 2, tag: ["new", "sale"], f: undefined, n: null, ok: true });
        expect(parseQuery(qs)).toEqual({ q: "camiseta niño", page: "2", tag: ["new", "sale"], ok: "true" });
        expect(qs).not.toContain("undefined");
    });

    it("parseQuery accepts ?, full URLs and fragments", () => {
        expect(parseQuery("?a=1&a=2")).toEqual({ a: ["1", "2"] });
        expect(parseQuery("https://x.test/p?a=1#top")).toEqual({ a: "1" });
        expect(parseQuery("")).toEqual({});
    });
});
