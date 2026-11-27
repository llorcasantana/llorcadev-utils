export type DeviceType = "mobile" | "tablet" | "desktop" | "widescreen" | "fullhd";

export interface DeviceInfo {
    type: DeviceType;
    width: number;
    height: number;
}

/** Anchos mínimos (px) a partir de los que empieza cada tipo. Son los breakpoints de Bulma. */
export interface DeviceBreakpoints {
    tablet: number;
    desktop: number;
    widescreen: number;
    fullhd: number;
}

export const DEFAULT_BREAKPOINTS: DeviceBreakpoints = {
    tablet: 769,
    desktop: 1024,
    widescreen: 1216,
    fullhd: 1408,
};

const hasWindow = () => typeof window !== "undefined";

/**
 * Determines the device type based on the provided width.
 *
 * SSR-safe: with no `window` (server, tests) and no explicit width,
 * it returns "desktop" as a neutral fallback instead of throwing.
 *
 * @param width - The window width (defaults to window.innerWidth).
 * @param breakpoints - Custom minimum widths per type.
 */
export function getDeviceType(
    width?: number,
    breakpoints: DeviceBreakpoints = DEFAULT_BREAKPOINTS,
): DeviceType {
    if (width === undefined && !hasWindow()) return "desktop";
    const w = width ?? window.innerWidth;
    if (w >= breakpoints.fullhd) return "fullhd";
    if (w >= breakpoints.widescreen) return "widescreen";
    if (w >= breakpoints.desktop) return "desktop";
    if (w >= breakpoints.tablet) return "tablet";
    return "mobile";
}

/**
 * Gets information about the current device, including type, width, and height.
 * SSR-safe: with no `window` it returns `{ type: "desktop", width: 0, height: 0 }`.
 */
export function getDeviceInfo(breakpoints?: DeviceBreakpoints): DeviceInfo {
    if (!hasWindow()) return { type: "desktop", width: 0, height: 0 };
    return {
        type: getDeviceType(window.innerWidth, breakpoints),
        width: window.innerWidth,
        height: window.innerHeight,
    };
}

export interface DeviceChangeOptions {
    /**
     * Llamar al callback una vez al suscribirse, con el estado actual.
     * Por defecto `true` (comportamiento histórico de esta utilidad).
     */
    immediate?: boolean;
}

/**
 * Executes a callback whenever the device dimensions actually change
 * (resize events that don't change width/height are ignored).
 * SSR-safe: with no `window` it returns a no-op unsubscribe function.
 *
 * @param callback - Function that receives the device information.
 * @returns A function to remove the device change listener.
 */
export function onDeviceChange(
    callback: (info: DeviceInfo) => void,
    options: DeviceChangeOptions = {},
): () => void {
    if (!hasWindow()) return () => {};
    const { immediate = true } = options;
    let last = getDeviceInfo();
    const handler = () => {
        const info = getDeviceInfo();
        if (info.width === last.width && info.height === last.height) return;
        last = info;
        callback(info);
    };
    window.addEventListener("resize", handler);
    if (immediate) callback(last);
    return () => window.removeEventListener("resize", handler);
}

/**
 * Indicates if the current device is mobile.
 */
export const isMobile = () => getDeviceType() === "mobile";

/**
 * Indicates if the current device is a tablet.
 */
export const isTablet = () => getDeviceType() === "tablet";

/**
 * Indicates if the current device is a desktop.
 */
export const isDesktop = () => getDeviceType() === "desktop";

/**
 * Indicates if the current device is widescreen.
 */
export const isWidescreen = () => getDeviceType() === "widescreen";

/**
 * Indicates if the current device is fullhd.
 */
export const isFullHD = () => getDeviceType() === "fullhd";
