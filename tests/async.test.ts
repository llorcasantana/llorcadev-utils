import { describe, expect, it } from "vitest";
import { TimeoutError, mapLimit, timeout } from "../src/ts/async";
import { sleep } from "../src/ts/retry";

describe("timeout", () => {
    it("resolves when the promise is faster than the limit", async () => {
        await expect(timeout(sleep(1).then(() => "ok"), 1000)).resolves.toBe("ok");
    });

    it("rejects with TimeoutError when it is slower", async () => {
        await expect(timeout(sleep(50), 5)).rejects.toBeInstanceOf(TimeoutError);
        await expect(timeout(sleep(50), 5, "custom")).rejects.toThrow("custom");
    });
});

describe("mapLimit", () => {
    it("preserves order and respects the concurrency limit", async () => {
        let inFlight = 0;
        let peak = 0;
        const results = await mapLimit([1, 2, 3, 4, 5, 6], 2, async (n) => {
            inFlight++;
            peak = Math.max(peak, inFlight);
            await sleep(n % 2 === 0 ? 5 : 15); // finish out of order on purpose
            inFlight--;
            return n * 10;
        });
        expect(results).toEqual([10, 20, 30, 40, 50, 60]);
        expect(peak).toBe(2);
    });

    it("handles empty input and propagates errors", async () => {
        await expect(mapLimit([], 3, async (n: number) => n)).resolves.toEqual([]);
        await expect(
            mapLimit([1, 2], 2, async (n) => {
                if (n === 2) throw new Error("boom");
                return n;
            }),
        ).rejects.toThrow("boom");
        await expect(mapLimit([1], 0, async (n) => n)).rejects.toThrow(RangeError);
    });
});
