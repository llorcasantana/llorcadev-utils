import { describe, expect, it } from "vitest";
import {
    AssertionError,
    assert,
    assertDefined,
    err,
    isErr,
    isOk,
    ok,
    tryCatch,
    tryCatchAsync,
    unwrapOr,
} from "../src/ts/result";
import { compareVersions, isNewerVersion, parseVersion, sortVersions } from "../src/ts/semver";

describe("Result", () => {
    it("ok/err discriminate and unwrapOr falls back", () => {
        const good = ok(5);
        const bad = err(new Error("x"));
        expect(isOk(good)).toBe(true);
        expect(isErr(bad)).toBe(true);
        expect(unwrapOr(good, 0)).toBe(5);
        expect(unwrapOr(bad, 0)).toBe(0);
        if (good.ok) expect(good.value).toBe(5);
    });

    it("tryCatch captures throws, including non-Error throws", () => {
        expect(tryCatch(() => JSON.parse('{"a":1}'))).toEqual({ ok: true, value: { a: 1 } });
        const failed = tryCatch(() => JSON.parse("nope"));
        expect(failed.ok).toBe(false);
        const thrownString = tryCatch(() => {
            throw "boom";
        });
        expect(thrownString.ok).toBe(false);
        if (!thrownString.ok) expect(thrownString.error.message).toBe("boom");
    });

    it("tryCatchAsync never rejects", async () => {
        await expect(tryCatchAsync(async () => 7)).resolves.toEqual({ ok: true, value: 7 });
        const failed = await tryCatchAsync(async () => {
            throw new Error("net down");
        });
        expect(failed.ok).toBe(false);
    });

    it("assert narrows and throws AssertionError; assertDefined returns the value", () => {
        expect(() => assert(false, "must")).toThrow(AssertionError);
        expect(() => assert(true)).not.toThrow();
        expect(assertDefined("x")).toBe("x");
        expect(() => assertDefined(null)).toThrow(AssertionError);
        expect(() => assertDefined(undefined, "missing id")).toThrow("missing id");
    });
});

describe("semver", () => {
    it("parseVersion is tolerant and honest", () => {
        expect(parseVersion("1.2.3")).toEqual({ major: 1, minor: 2, patch: 3, prerelease: undefined });
        expect(parseVersion("v1.2")).toEqual({ major: 1, minor: 2, patch: 0, prerelease: undefined });
        expect(parseVersion("2.0.0-alpha.1")?.prerelease).toEqual(["alpha", "1"]);
        expect(parseVersion("la última")).toBeNull();
        expect(parseVersion("1.x.0")).toBeNull();
    });

    it("compareVersions compares numerically, not lexically", () => {
        expect(compareVersions("1.10.0", "1.9.0")).toBe(1);
        expect(compareVersions("1.9.0", "1.10.0")).toBe(-1);
        expect(compareVersions("v2.0.0", "2.0.0")).toBe(0);
        expect(() => compareVersions("abc", "1.0.0")).toThrow();
    });

    it("prereleases sort before their release, per semver rules", () => {
        expect(compareVersions("1.0.0-alpha", "1.0.0")).toBe(-1);
        expect(compareVersions("1.0.0-alpha", "1.0.0-alpha.1")).toBe(-1);
        expect(compareVersions("1.0.0-alpha.1", "1.0.0-alpha.beta")).toBe(-1);
        expect(compareVersions("1.0.0-beta.2", "1.0.0-beta.11")).toBe(-1);
    });

    it("isNewerVersion and sortVersions", () => {
        expect(isNewerVersion("1.4.0", "1.3.0")).toBe(true);
        expect(isNewerVersion("1.3.0", "1.3.0")).toBe(false);
        expect(sortVersions(["1.10.0", "1.2.0", "1.9.0"])).toEqual(["1.2.0", "1.9.0", "1.10.0"]);
        expect(sortVersions(["1.2.0", "1.10.0"], true)).toEqual(["1.10.0", "1.2.0"]);
    });
});
