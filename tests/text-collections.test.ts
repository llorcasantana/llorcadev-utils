import { describe, expect, it } from "vitest";
import { slugify } from "../src/ts/slugify";
import { chunk, dedupeBy, groupBy, groupByMap } from "../src/ts/collections";

describe("slugify", () => {
    it("strips Spanish accents and punctuation", () => {
        expect(slugify("Camiseta Niño ¡Oferta!")).toBe("camiseta-nino-oferta");
        expect(slugify("Árbol de Navidad 2026")).toBe("arbol-de-navidad-2026");
        expect(slugify("  ¡Hola,   mundo!  ")).toBe("hola-mundo");
    });

    it("honours separator and maxLength on a word boundary", () => {
        expect(slugify("Hola mundo", { separator: "_" })).toBe("hola_mundo");
        expect(slugify("uno dos tres cuatro", { maxLength: 12 })).toBe("uno-dos");
    });
});

describe("collections", () => {
    const items = [
        { id: 1, cat: "a" },
        { id: 2, cat: "b" },
        { id: 3, cat: "a" },
        { id: 2, cat: "b" },
    ];

    it("groupBy groups into a record", () => {
        const grouped = groupBy(items, (i) => i.cat);
        expect(grouped.a.map((i) => i.id)).toEqual([1, 3]);
        expect(grouped.b).toHaveLength(2);
    });

    it("groupByMap keeps non-string keys", () => {
        const grouped = groupByMap(items, (i) => i.id);
        expect(grouped.get(2)).toHaveLength(2);
    });

    it("dedupeBy keeps the first of each key", () => {
        expect(dedupeBy(items, (i) => i.id).map((i) => i.id)).toEqual([1, 2, 3]);
    });

    it("chunk splits and validates size", () => {
        expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
        expect(() => chunk([1], 0)).toThrow(RangeError);
    });
});
