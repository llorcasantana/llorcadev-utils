import { describe, expect, it, vi } from "vitest";
import { shortId, uid } from "../src/ts/ids";
import { createEmitter } from "../src/ts/emitter";
import { memoize, once } from "../src/ts/memo";
import { isUuid } from "../src/ts/guards";

describe("ids", () => {
    it("uid returns valid, distinct UUIDs", () => {
        const a = uid();
        const b = uid();
        expect(isUuid(a)).toBe(true);
        expect(a).not.toBe(b);
    });

    it("shortId respects length and alphabet", () => {
        expect(shortId()).toHaveLength(10);
        expect(shortId(6)).toHaveLength(6);
        expect(shortId(12, "0123456789")).toMatch(/^\d{12}$/);
        expect(shortId(20)).not.toBe(shortId(20));
        expect(() => shortId(0)).toThrow(RangeError);
    });
});

describe("emitter", () => {
    it("delivers typed events, counts listeners and unsubscribes", () => {
        const bus = createEmitter<{ paid: [string, number]; failed: [string] }>();
        const onPaid = vi.fn();
        const off = bus.on("paid", onPaid);
        expect(bus.listenerCount("paid")).toBe(1);
        expect(bus.emit("paid", "ord_1", 1999)).toBe(true);
        expect(onPaid).toHaveBeenCalledWith("ord_1", 1999);
        off();
        expect(bus.emit("paid", "ord_2", 100)).toBe(false);
        expect(onPaid).toHaveBeenCalledTimes(1);
    });

    it("once fires exactly once, off(event) clears all", () => {
        const bus = createEmitter<{ ping: [] }>();
        const fn = vi.fn();
        bus.once("ping", fn);
        bus.emit("ping");
        bus.emit("ping");
        expect(fn).toHaveBeenCalledTimes(1);
        bus.on("ping", fn);
        bus.off("ping");
        expect(bus.listenerCount("ping")).toBe(0);
    });
});

describe("memoize and once", () => {
    it("memoize caches by arguments and can clear", () => {
        const fn = vi.fn((a: number, b: number) => a + b);
        const cached = memoize(fn);
        expect(cached(1, 2)).toBe(3);
        expect(cached(1, 2)).toBe(3);
        expect(fn).toHaveBeenCalledTimes(1);
        expect(cached.size()).toBe(1);
        cached.clear();
        expect(cached(1, 2)).toBe(3);
        expect(fn).toHaveBeenCalledTimes(2);
    });

    it("memoize expires entries after the TTL", async () => {
        vi.useFakeTimers();
        const fn = vi.fn(() => Math.random());
        const cached = memoize(fn, { ttlMs: 1000 });
        const first = cached();
        expect(cached()).toBe(first);
        vi.advanceTimersByTime(1001);
        expect(cached()).not.toBe(first);
        vi.useRealTimers();
    });

    it("memoize evicts oldest entries past maxSize", () => {
        const cached = memoize((n: number) => n * 2, { maxSize: 2 });
        cached(1);
        cached(2);
        cached(3);
        expect(cached.size()).toBe(2);
    });

    it("once runs the function a single time", () => {
        const fn = vi.fn(() => 42);
        const only = once(fn);
        expect(only()).toBe(42);
        expect(only()).toBe(42);
        expect(fn).toHaveBeenCalledTimes(1);
    });
});
