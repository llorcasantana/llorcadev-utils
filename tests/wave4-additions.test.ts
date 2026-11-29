import { describe, expect, it, vi } from "vitest";
import { TimeoutError, waitFor } from "../src/ts/async";
import { sleep, throttle } from "../src/ts/retry";
import { camelCase, kebabCase, pascalCase, snakeCase } from "../src/ts/strings";
import { average, median, percentile } from "../src/ts/numbers";
import { maxBy, minBy, sample, shuffle } from "../src/ts/collections";

describe("waitFor", () => {
    it("returns once the condition turns true", async () => {
        let flag = false;
        setTimeout(() => (flag = true), 30);
        await expect(waitFor(() => flag, { timeoutMs: 1000, intervalMs: 5 })).resolves.toBeUndefined();
    });

    it("throws TimeoutError when it never happens", async () => {
        await expect(waitFor(() => false, { timeoutMs: 30, intervalMs: 5 })).rejects.toBeInstanceOf(TimeoutError);
    });

    it("supports async conditions", async () => {
        let calls = 0;
        await waitFor(async () => ++calls >= 3, { timeoutMs: 1000, intervalMs: 1 });
        expect(calls).toBe(3);
    });
});

describe("throttle", () => {
    it("leading runs at once, trailing runs the last call after the interval", async () => {
        vi.useFakeTimers();
        const fn = vi.fn();
        const throttled = throttle(fn, 100);
        throttled("a");
        throttled("b");
        throttled("c");
        expect(fn).toHaveBeenCalledTimes(1);
        expect(fn).toHaveBeenCalledWith("a");
        vi.advanceTimersByTime(100);
        expect(fn).toHaveBeenCalledTimes(2);
        expect(fn).toHaveBeenLastCalledWith("c");
        vi.useRealTimers();
    });
});

describe("case converters", () => {
    it("convert between styles, accents stripped", () => {
        expect(camelCase("nombre de usuario")).toBe("nombreDeUsuario");
        expect(camelCase("nombre_de-usuario")).toBe("nombreDeUsuario");
        expect(camelCase("camiseta niño grande")).toBe("camisetaNinoGrande");
        expect(pascalCase("nombre de usuario")).toBe("NombreDeUsuario");
        expect(kebabCase("nombreDeUsuario")).toBe("nombre-de-usuario");
        expect(snakeCase("nombreDeUsuario")).toBe("nombre_de_usuario");
        expect(kebabCase("HTTPS connection")).toBe("https-connection");
    });
});

describe("stats", () => {
    it("average and median, empty is 0 by design", () => {
        expect(average([1, 2, 3, 4])).toBe(2.5);
        expect(average([])).toBe(0);
        expect(median([3, 1, 2])).toBe(2);
        expect(median([1, 2, 3, 4])).toBe(2.5);
        expect(median([])).toBe(0);
    });

    it("percentile uses nearest-rank", () => {
        const values = Array.from({ length: 100 }, (_, i) => i + 1);
        expect(percentile(values, 50)).toBe(50);
        expect(percentile(values, 95)).toBe(95);
        expect(percentile(values, 100)).toBe(100);
        expect(percentile([], 95)).toBe(0);
        expect(() => percentile(values, 101)).toThrow(RangeError);
    });
});

describe("shuffle, sample, minBy, maxBy", () => {
    it("shuffle with a rigged rng is deterministic and doesn't mutate", () => {
        const original = [1, 2, 3, 4];
        const out = shuffle(original, () => 0);
        expect(out).toEqual([2, 3, 4, 1]); // j always 0: each swap moves position i to front rotation
        expect(original).toEqual([1, 2, 3, 4]);
        expect([...shuffle([1, 2, 3, 4, 5])].sort()).toEqual([1, 2, 3, 4, 5]);
    });

    it("sample picks by rng and handles empty", () => {
        expect(sample(["a", "b", "c"], () => 0.99)).toBe("c");
        expect(sample([], () => 0)).toBeUndefined();
    });

    it("minBy and maxBy find by projection", () => {
        const items = [{ n: "a", v: 3 }, { n: "b", v: 1 }, { n: "c", v: 2 }];
        expect(minBy(items, (i) => i.v)?.n).toBe("b");
        expect(maxBy(items, (i) => i.v)?.n).toBe("a");
        expect(minBy([], (i: number) => i)).toBeUndefined();
    });
});
