import { describe, expect, it } from "vitest";
import { addBusinessDays, businessDaysBetween, isBusinessDay, timeAgo } from "../src/ts/dates";

// Fechas con constructor local (año, mes, día) para que el test no dependa de la zona horaria.
// Enero 2026: el 2 es viernes, el 5 lunes, el 1 jueves (festivo típico).
const fri = new Date(2026, 0, 2);
const mon = new Date(2026, 0, 5);

describe("business days", () => {
    it("knows weekends are not business days", () => {
        expect(isBusinessDay(fri)).toBe(true);
        expect(isBusinessDay(new Date(2026, 0, 3))).toBe(false); // sábado
        expect(isBusinessDay(new Date(2026, 0, 1), ["2026-01-01"])).toBe(false); // festivo
    });

    it("adds business days skipping weekends and holidays", () => {
        expect(addBusinessDays(fri, 1).getDate()).toBe(5); // viernes + 1 = lunes
        expect(addBusinessDays(fri, 1, ["2026-01-05"]).getDate()).toBe(6); // lunes festivo → martes
        expect(addBusinessDays(mon, -1).getDate()).toBe(2); // hacia atrás
        expect(addBusinessDays(fri, 0).getTime()).toBe(fri.getTime());
    });

    it("counts business days between dates", () => {
        expect(businessDaysBetween(fri, mon)).toBe(1);
        expect(businessDaysBetween(fri, new Date(2026, 0, 9))).toBe(5); // vie→vie siguiente
        expect(businessDaysBetween(mon, fri)).toBe(-1);
        expect(businessDaysBetween(fri, fri)).toBe(0);
    });
});

describe("timeAgo", () => {
    const now = new Date("2026-06-15T12:00:00");

    it("formats past and future in Spanish by default", () => {
        expect(timeAgo(new Date(now.getTime() - 3 * 3600_000), "es", now)).toBe("hace 3 horas");
        expect(timeAgo(new Date(now.getTime() - 60_000), "es", now)).toBe("hace 1 minuto");
        // Intl con numeric:"auto" usa la forma especial del idioma para +2 días.
        expect(timeAgo(new Date(now.getTime() + 2 * 24 * 3600_000), "es", now)).toBe("pasado mañana");
        expect(timeAgo(new Date(now.getTime() + 5 * 24 * 3600_000), "es", now)).toBe("dentro de 5 días");
    });

    it("formats in English when asked", () => {
        expect(timeAgo(new Date(now.getTime() - 3 * 3600_000), "en", now)).toBe("3 hours ago");
    });
});
