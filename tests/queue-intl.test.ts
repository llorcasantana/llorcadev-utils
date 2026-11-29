import { describe, expect, it, vi } from "vitest";
import { createQueue } from "../src/ts/queue";
import { formatCurrency, formatDate, formatList, formatNumber } from "../src/ts/intl";
import { sleep } from "../src/ts/retry";

describe("createQueue", () => {
    it("respects concurrency, returns each task's own result, and drains", async () => {
        const queue = createQueue(2);
        let inFlight = 0;
        let peak = 0;
        const make = (n: number) =>
            queue.add(async () => {
                inFlight++;
                peak = Math.max(peak, inFlight);
                await sleep(10);
                inFlight--;
                return n * 2;
            });
        const results = Promise.all([make(1), make(2), make(3), make(4)]);
        await queue.onIdle();
        await expect(results).resolves.toEqual([2, 4, 6, 8]);
        expect(peak).toBe(2);
        expect(queue.size()).toBe(0);
        expect(queue.running()).toBe(0);
    });

    it("a failing task rejects its own promise but not the queue", async () => {
        const queue = createQueue(1);
        const bad = queue.add(async () => {
            throw new Error("boom");
        });
        const good = queue.add(async () => "fine");
        await expect(bad).rejects.toThrow("boom");
        await expect(good).resolves.toBe("fine");
        await queue.onIdle();
    });

    it("onIdle resolves immediately when there's nothing to do", async () => {
        await expect(createQueue().onIdle()).resolves.toBeUndefined();
        expect(() => createQueue(0)).toThrow(RangeError);
    });
});

describe("intl helpers", () => {
    it("formatList joins the way the language writes it", () => {
        expect(formatList(["Ana", "Luis", "Zoe"], "es")).toBe("Ana, Luis y Zoe");
        expect(formatList(["Ana", "Luis"], "es")).toBe("Ana y Luis");
        expect(formatList(["Ana", "Luis", "Zoe"], "en-US")).toBe("Ana, Luis, and Zoe");
        expect(formatList([], "es")).toBe("");
    });

    it("formatDate presets localize", () => {
        const date = new Date(2026, 5, 15);
        expect(formatDate(date, "es", "long")).toBe("15 de junio de 2026");
        expect(formatDate(date, "en-US", "long")).toBe("June 15, 2026");
    });

    it("formatNumber and formatCurrency localize", () => {
        // En español Intl no agrupa los millares de 4 cifras (minimumGroupingDigits), sí de 5.
        expect(formatNumber(12345.5, "es")).toBe("12.345,5");
        expect(formatCurrency(19.99, "USD", "en-US")).toBe("$19.99");
        expect(formatNumber(0.25, "en-US", { style: "percent" })).toBe("25%");
    });
});
