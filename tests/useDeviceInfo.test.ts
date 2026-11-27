import { afterEach, describe, expect, it, vi } from "vitest";
import { getDeviceInfo, getDeviceType, onDeviceChange } from "../src/ts/useDeviceInfo";

afterEach(() => vi.unstubAllGlobals());

describe("getDeviceType", () => {
    it("classifies by width with the default breakpoints", () => {
        expect(getDeviceType(500)).toBe("mobile");
        expect(getDeviceType(800)).toBe("tablet");
        expect(getDeviceType(1100)).toBe("desktop");
        expect(getDeviceType(1300)).toBe("widescreen");
        expect(getDeviceType(1920)).toBe("fullhd");
    });

    it("accepts custom breakpoints", () => {
        const bp = { tablet: 600, desktop: 900, widescreen: 1200, fullhd: 1600 };
        expect(getDeviceType(950, bp)).toBe("desktop");
        expect(getDeviceType(950)).toBe("tablet");
    });

    it("is SSR-safe: no window, no crash, neutral fallback", () => {
        expect(getDeviceType()).toBe("desktop");
        expect(getDeviceInfo()).toEqual({ type: "desktop", width: 0, height: 0 });
        expect(onDeviceChange(() => {})).toBeTypeOf("function");
    });
});

describe("onDeviceChange with a window", () => {
    it("fires immediately by default and only on real changes", () => {
        const listeners = new Map<string, () => void>();
        vi.stubGlobal("window", {
            innerWidth: 1200,
            innerHeight: 800,
            addEventListener: (name: string, fn: () => void) => listeners.set(name, fn),
            removeEventListener: (name: string) => listeners.delete(name),
        });
        const seen: number[] = [];
        const off = onDeviceChange((info) => seen.push(info.width));
        expect(seen).toEqual([1200]); // immediate

        listeners.get("resize")!(); // nothing changed
        expect(seen).toEqual([1200]);

        (globalThis as any).window.innerWidth = 500;
        listeners.get("resize")!();
        expect(seen).toEqual([1200, 500]);

        off();
        expect(listeners.size).toBe(0);
    });
});
