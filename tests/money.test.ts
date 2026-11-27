import { describe, expect, it } from "vitest";
import {
    addMoney,
    compareMoney,
    currencyExponent,
    formatMoney,
    fromCents,
    money,
    multiplyMoney,
    splitMoney,
    subtractMoney,
    sumMoney,
} from "../src/ts/money";

describe("money parsing", () => {
    it("parses decimal strings exactly, without float error", () => {
        expect(money("19.99").cents).toBe(1999);
        expect(money("0.10").cents + money("0.20").cents).toBe(money("0.30").cents);
        expect(money("-5.5").cents).toBe(-550);
    });

    it("respects the currency exponent", () => {
        expect(currencyExponent("JPY")).toBe(0);
        expect(currencyExponent("KWD")).toBe(3);
        expect(currencyExponent("USD")).toBe(2);
        expect(money("500", "JPY").cents).toBe(500);
        expect(money("1.234", "KWD").cents).toBe(1234);
    });

    it("rejects garbage and non-integer cents", () => {
        expect(() => money("abc")).toThrow(TypeError);
        expect(() => fromCents(10.5)).toThrow(TypeError);
    });
});

describe("money arithmetic", () => {
    it("adds, subtracts and sums — and refuses to mix currencies", () => {
        const a = money("10.00", "USD");
        const b = money("2.50", "USD");
        expect(addMoney(a, b).cents).toBe(1250);
        expect(subtractMoney(a, b).cents).toBe(750);
        expect(sumMoney([a, b, b], "USD").cents).toBe(1500);
        expect(() => addMoney(a, money("1.00", "EUR"))).toThrow(TypeError);
    });

    it("multiplies with explicit rounding", () => {
        expect(multiplyMoney(money("10.00"), 0.07).cents).toBe(70); // tax
        expect(multiplyMoney(fromCents(101), 0.5, "half-up").cents).toBe(51);
        expect(multiplyMoney(fromCents(101), 0.5, "down").cents).toBe(50);
        expect(multiplyMoney(fromCents(105), 0.5, "half-even").cents).toBe(52);
    });

    it("compares within a currency", () => {
        expect(compareMoney(money("1.00"), money("2.00"))).toBe(-1);
        expect(compareMoney(money("2.00"), money("2.00"))).toBe(0);
    });
});

describe("splitMoney", () => {
    it("never loses or invents a cent", () => {
        const parts = splitMoney(money("100.00"), 3);
        expect(parts.map((p) => p.cents)).toEqual([3334, 3333, 3333]);
        expect(parts.reduce((s, p) => s + p.cents, 0)).toBe(10000);
    });

    it("splits proportionally to weights", () => {
        const parts = splitMoney(money("10.00"), [1, 3]);
        expect(parts.map((p) => p.cents)).toEqual([250, 750]);
    });

    it("handles odd cents over many parts", () => {
        const parts = splitMoney(fromCents(101), 7);
        expect(parts.reduce((s, p) => s + p.cents, 0)).toBe(101);
    });
});

describe("formatMoney", () => {
    it("formats with Intl using the currency exponent", () => {
        expect(formatMoney(money("19.99", "USD"), "en-US")).toBe("$19.99");
        expect(formatMoney(money("500", "JPY"), "en-US")).toBe("¥500");
    });
});
