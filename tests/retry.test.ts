import { describe, expect, it, vi } from "vitest";
import { debounce, retry, sleep } from "../src/ts/retry";

describe("retry", () => {
    it("returns on first success without retrying", async () => {
        const fn = vi.fn(async () => 42);
        await expect(retry(fn, { baseDelayMs: 1 })).resolves.toBe(42);
        expect(fn).toHaveBeenCalledTimes(1);
    });

    it("retries until it succeeds and reports each retry", async () => {
        let attempts = 0;
        const onRetry = vi.fn();
        const result = await retry(
            async () => {
                attempts++;
                if (attempts < 3) throw new Error("flaky");
                return "ok";
            },
            { retries: 3, baseDelayMs: 1, jitter: false, onRetry },
        );
        expect(result).toBe("ok");
        expect(attempts).toBe(3);
        expect(onRetry).toHaveBeenCalledTimes(2);
    });

    it("throws the last error when attempts run out", async () => {
        const fn = vi.fn(async () => {
            throw new Error("always");
        });
        await expect(retry(fn, { retries: 2, baseDelayMs: 1, jitter: false })).rejects.toThrow("always");
        expect(fn).toHaveBeenCalledTimes(2);
    });

    it("honours shouldRetry", async () => {
        const fn = vi.fn(async () => {
            throw new Error("fatal");
        });
        await expect(
            retry(fn, { retries: 5, baseDelayMs: 1, shouldRetry: () => false }),
        ).rejects.toThrow("fatal");
        expect(fn).toHaveBeenCalledTimes(1);
    });
});

describe("sleep and debounce", () => {
    it("sleep waits", async () => {
        const start = Date.now();
        await sleep(20);
        expect(Date.now() - start).toBeGreaterThanOrEqual(15);
    });

    it("debounce runs only the last call and can cancel", async () => {
        vi.useFakeTimers();
        const fn = vi.fn();
        const debounced = debounce(fn, 100);
        debounced("a");
        debounced("b");
        vi.advanceTimersByTime(100);
        expect(fn).toHaveBeenCalledTimes(1);
        expect(fn).toHaveBeenCalledWith("b");
        debounced("c");
        debounced.cancel();
        vi.advanceTimersByTime(200);
        expect(fn).toHaveBeenCalledTimes(1);
        vi.useRealTimers();
    });
});
