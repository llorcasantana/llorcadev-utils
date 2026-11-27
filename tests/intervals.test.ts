import { describe, expect, it } from "vitest";
import { findFreeSlots, isFree, mergeIntervals, overlapMs, overlaps } from "../src/ts/intervals";

const h = (hour: number) => new Date(`2026-01-01T${String(hour).padStart(2, "0")}:00:00Z`);
const ms = (interval: { start: number; end: number }) =>
    [new Date(interval.start).getUTCHours(), new Date(interval.end).getUTCHours()] as const;

describe("overlaps", () => {
    it("detects overlap and treats touching ends as no overlap", () => {
        expect(overlaps({ start: h(9), end: h(11) }, { start: h(10), end: h(12) })).toBe(true);
        expect(overlaps({ start: h(9), end: h(10) }, { start: h(10), end: h(11) })).toBe(false);
        expect(overlapMs({ start: h(9), end: h(11) }, { start: h(10), end: h(12) })).toBe(3_600_000);
    });

    it("rejects empty intervals", () => {
        expect(() => overlaps({ start: h(10), end: h(10) }, { start: h(9), end: h(11) })).toThrow(RangeError);
    });
});

describe("mergeIntervals", () => {
    it("merges overlapping and touching intervals, sorted, without mutating input", () => {
        const input = [
            { start: h(11), end: h(12) },
            { start: h(9), end: h(10) },
            { start: h(10), end: h(11) },
            { start: h(15), end: h(16) },
        ];
        const merged = mergeIntervals(input);
        expect(merged.map(ms)).toEqual([
            [9, 12],
            [15, 16],
        ]);
        expect((input[0].start as Date).getTime()).toBe(h(11).getTime());
        expect((input[0].end as Date).getTime()).toBe(h(12).getTime());
    });
});

describe("findFreeSlots", () => {
    it("returns the gaps inside the window", () => {
        const busy = [{ start: h(10), end: h(11) }, { start: h(14), end: h(15) }];
        const free = findFreeSlots(busy, h(9), h(17));
        expect(free.map(ms)).toEqual([
            [9, 10],
            [11, 14],
            [15, 17],
        ]);
    });

    it("clips busy blocks to the window and filters short slots", () => {
        const busy = [{ start: h(7), end: h(10) }, { start: h(16), end: h(20) }];
        const free = findFreeSlots(busy, h(9), h(17), 2 * 3_600_000);
        expect(free.map(ms)).toEqual([[10, 16]]);
    });

    it("isFree answers directly", () => {
        const busy = [{ start: h(10), end: h(11) }];
        expect(isFree(busy, h(11), h(12))).toBe(true);
        expect(isFree(busy, h(10), h(11))).toBe(false);
    });
});
