import { describe, expect, it } from "vitest";
import { envBool, envInt, envNumber, getEnv, requireEnv } from "../src/ts/env";
import { isEmail, isEmpty, isUrl, isUuid } from "../src/ts/guards";

const source = {
    PORT: "3000",
    RATIO: "0.5",
    DEBUG: "yes",
    EMPTY: "",
    BROKEN: "abc",
};

describe("env", () => {
    it("getEnv falls back on missing and empty values", () => {
        expect(getEnv("PORT", "x", source)).toBe("3000");
        expect(getEnv("NOPE", "fallback", source)).toBe("fallback");
        expect(getEnv("EMPTY", "fallback", source)).toBe("fallback");
        expect(getEnv("NOPE", undefined, source)).toBeUndefined();
    });

    it("requireEnv throws naming the missing variable", () => {
        expect(requireEnv("PORT", source)).toBe("3000");
        expect(() => requireEnv("DATABASE_URL", source)).toThrow("DATABASE_URL");
    });

    it("envBool understands the usual spellings", () => {
        expect(envBool("DEBUG", false, source)).toBe(true);
        expect(envBool("NOPE", true, source)).toBe(true);
        expect(envBool("BROKEN", true, source)).toBe(true); // invalid → fallback
        expect(envBool("X", false, { X: "off" })).toBe(false);
    });

    it("envNumber and envInt parse or fall back", () => {
        expect(envNumber("RATIO", 1, source)).toBe(0.5);
        expect(envNumber("BROKEN", 9, source)).toBe(9);
        expect(envInt("PORT", 80, source)).toBe(3000);
        expect(envInt("RATIO", 7, source)).toBe(7); // 0.5 is not an int
    });
});

describe("guards", () => {
    it("isEmail is pragmatic", () => {
        expect(isEmail("ana@example.com")).toBe(true);
        expect(isEmail("ana@example")).toBe(false);
        expect(isEmail("ana example.com")).toBe(false);
        expect(isEmail("@example.com")).toBe(false);
        expect(isEmail("")).toBe(false);
    });

    it("isUrl validates and checks protocol", () => {
        expect(isUrl("https://example.com/x")).toBe(true);
        expect(isUrl("ftp://example.com")).toBe(false);
        expect(isUrl("ftp://example.com", ["ftp:"])).toBe(true);
        expect(isUrl("not a url")).toBe(false);
    });

    it("isUuid accepts any version, case-insensitive", () => {
        expect(isUuid("123e4567-e89b-12d3-a456-426614174000")).toBe(true);
        expect(isUuid("123E4567-E89B-12D3-A456-426614174000")).toBe(true);
        expect(isUuid("123e4567e89b12d3a456426614174000")).toBe(false);
    });

    it("isEmpty knows what empty means per type", () => {
        expect(isEmpty(null)).toBe(true);
        expect(isEmpty("   ")).toBe(true);
        expect(isEmpty([])).toBe(true);
        expect(isEmpty({})).toBe(true);
        expect(isEmpty(new Map())).toBe(true);
        expect(isEmpty(0)).toBe(false);
        expect(isEmpty(false)).toBe(false);
        expect(isEmpty("x")).toBe(false);
    });
});
