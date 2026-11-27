import { describe, expect, it } from "vitest";
import { resetFields, useFieldReseter, useFieldResetter } from "../src/ts/useFieldReseter";

describe("useFieldReseter", () => {
    it("resets primitives in place, keeping the reference and the keys", () => {
        const obj = { title: "T-Shirt", price: 25, active: true, tags: ["new"], meta: { stock: 15 } };
        const out = useFieldReseter(obj);
        expect(out).toBe(obj);
        expect(obj).toEqual({ title: "", price: 0, active: false, tags: [], meta: { stock: 0 } });
    });

    it("respects skip and byKey rules", () => {
        const obj = { status: "paid", price: 10, name: "x" };
        useFieldReseter(obj, { skip: ["status"], rules: { byKey: { price: 1 } } });
        expect(obj).toEqual({ status: "paid", price: 1, name: "" });
    });

    it("does NOT null out Date, class instances or functions", () => {
        class Money {
            constructor(public cents: number) {}
        }
        const when = new Date("2025-09-07T00:00:00Z");
        const money = new Money(500);
        const fn = () => 1;
        const obj: Record<string, unknown> = { when, money, fn, name: "x" };
        useFieldReseter(obj);
        expect(obj.when).toBe(when);
        expect(obj.money).toBe(money);
        expect(obj.fn).toBe(fn);
        expect(obj.name).toBe("");
    });

    it("turns undefined into null so keys survive JSON", () => {
        const obj: Record<string, unknown> = { note: undefined };
        useFieldReseter(obj);
        expect("note" in obj).toBe(true);
        expect(obj.note).toBeNull();
    });

    it("aliases point at the same function", () => {
        expect(useFieldResetter).toBe(useFieldReseter);
        expect(resetFields).toBe(useFieldReseter);
    });
});
