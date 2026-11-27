import { describe, expect, it } from "vitest";
import { capitalize, initials, pluralize, truncate } from "../src/ts/strings";
import { deepClone, get, isPlainObject, omit, pick } from "../src/ts/objects";
import { clamp, formatBytes, formatCompact, percent, range } from "../src/ts/numbers";
import { partition, sortBy, sumBy } from "../src/ts/collections";

describe("strings", () => {
    it("truncate cuts on word boundaries and counts the suffix", () => {
        expect(truncate("una frase muy larga", 9)).toBe("una…");
        expect(truncate("corto", 10)).toBe("corto");
        expect(truncate("sin espacios aquí", 6, "...")).toBe("sin...");
        expect(truncate("hola", 3).length).toBeLessThanOrEqual(3);
    });

    it("capitalize and initials", () => {
        expect(capitalize("hola")).toBe("Hola");
        expect(capitalize("")).toBe("");
        expect(initials("José Llorca Santana")).toBe("JL");
        expect(initials("María", 1)).toBe("M");
    });

    it("pluralize does the Spanish plural", () => {
        expect(pluralize(1, "producto")).toBe("1 producto");
        expect(pluralize(3, "producto")).toBe("3 productos");
        expect(pluralize(0, "producto")).toBe("0 productos");
        expect(pluralize(2, "mes", "meses")).toBe("2 meses");
        expect(pluralize(5, "orden")).toBe("5 ordenes"); // regla simple: consonante → +es
    });
});

describe("objects", () => {
    const user = { id: 1, name: "Ana", secret: "x", address: { city: "La Habana" } };

    it("pick and omit keep types and don't mutate", () => {
        expect(pick(user, ["id", "name"])).toEqual({ id: 1, name: "Ana" });
        expect(omit(user, ["secret"])).not.toHaveProperty("secret");
        expect(user.secret).toBe("x");
    });

    it("get reads dotted paths with a fallback", () => {
        expect(get(user, "address.city")).toBe("La Habana");
        expect(get(user, "address.zip", "—")).toBe("—");
        expect(get({ items: [{ name: "a" }] }, "items.0.name")).toBe("a");
        expect(get(null, "a.b", 42)).toBe(42);
    });

    it("deepClone clones Dates and nested structures for real", () => {
        const original = { when: new Date(0), nested: { list: [1, 2] } };
        const copy = deepClone(original);
        expect(copy).toEqual(original);
        expect(copy.when).toBeInstanceOf(Date);
        copy.nested.list.push(3);
        expect(original.nested.list).toEqual([1, 2]);
    });

    it("isPlainObject distinguishes plain from class instances", () => {
        expect(isPlainObject({})).toBe(true);
        expect(isPlainObject(new Date())).toBe(false);
        expect(isPlainObject(null)).toBe(false);
    });
});

describe("numbers", () => {
    it("clamp, range and percent", () => {
        expect(clamp(15, 0, 10)).toBe(10);
        expect(clamp(-5, 0, 10)).toBe(0);
        expect(range(0, 5)).toEqual([0, 1, 2, 3, 4]);
        expect(range(5, 0, -2)).toEqual([5, 3, 1]);
        expect(percent(25, 200)).toBe(12.5);
        expect(percent(1, 0)).toBe(0);
    });

    it("formatBytes is human and localized", () => {
        expect(formatBytes(0)).toBe("0 B");
        expect(formatBytes(1536)).toBe("1.5 KB");
        expect(formatBytes(1536, "es")).toBe("1,5 KB");
        expect(formatBytes(5 * 1024 * 1024)).toBe("5 MB");
    });

    it("formatCompact compacts", () => {
        expect(formatCompact(12500, "en-US")).toBe("12.5K");
    });
});

describe("collections, wave 2", () => {
    it("sortBy sorts by several keys without mutating", () => {
        const people = [
            { last: "Pérez", first: "Zoe" },
            { last: "Pérez", first: "Ana" },
            { last: "Díaz", first: "Luis" },
        ];
        const sorted = sortBy(people, (p) => p.last, (p) => p.first);
        expect(sorted.map((p) => `${p.last}/${p.first}`)).toEqual(["Díaz/Luis", "Pérez/Ana", "Pérez/Zoe"]);
        expect(people[0].first).toBe("Zoe");
    });

    it("partition and sumBy", () => {
        const [even, odd] = partition([1, 2, 3, 4], (n) => n % 2 === 0);
        expect(even).toEqual([2, 4]);
        expect(odd).toEqual([1, 3]);
        expect(sumBy([{ v: 1.5 }, { v: 2.5 }], (i) => i.v)).toBe(4);
    });
});
