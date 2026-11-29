export interface SemVersion {
    major: number;
    minor: number;
    patch: number;
    /** Identificadores del prerelease, si los hay: "alpha.1" → ["alpha", "1"]. */
    prerelease?: string[];
}

/**
 * Parsea una versión tolerante: acepta `v` inicial y partes ausentes
 * (`"1.2"` es 1.2.0). Devuelve null si no es una versión — porque
 * `"la última"` no es una versión, y fingir otra cosa sería peor.
 */
const VERSION_RE = /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?$/;

export function parseVersion(version: string): SemVersion | null {
    const match = VERSION_RE.exec(version.trim());
    if (!match) return null;
    return {
        major: Number(match[1]),
        minor: Number(match[2] ?? 0),
        patch: Number(match[3] ?? 0),
        prerelease: match[4] ? match[4].split(".") : undefined,
    };
}

const comparePrerelease = (a: string[] | undefined, b: string[] | undefined): number => {
    // Sin prerelease manda sobre con prerelease: 1.0.0 > 1.0.0-alpha.
    if (a === undefined && b === undefined) return 0;
    if (a === undefined) return 1;
    if (b === undefined) return -1;
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const ai = a[i];
        const bi = b[i];
        if (ai === undefined) return -1; // lista más corta, siendo prefijo, va antes
        if (bi === undefined) return 1;
        const aNum = /^\d+$/.test(ai);
        const bNum = /^\d+$/.test(bi);
        if (aNum && bNum) {
            const diff = Number(ai) - Number(bi);
            if (diff !== 0) return diff < 0 ? -1 : 1;
        } else if (aNum) return -1; // numérico < alfanumérico
        else if (bNum) return 1;
        else if (ai !== bi) return ai < bi ? -1 : 1;
    }
    return 0;
};

/**
 * Compara dos versiones: -1 si `a < b`, 0 si son iguales, 1 si `a > b`.
 * Numérico de verdad: `"1.10.0"` es mayor que `"1.9.0"`, cosa que la
 * comparación de strings de toda la vida dice al revés.
 * Lanza si alguna no se puede parsear.
 */
export function compareVersions(a: string, b: string): number {
    const va = parseVersion(a);
    const vb = parseVersion(b);
    if (!va) throw new Error(`compareVersions: invalid version "${a}"`);
    if (!vb) throw new Error(`compareVersions: invalid version "${b}"`);
    for (const key of ["major", "minor", "patch"] as const) {
        if (va[key] !== vb[key]) return va[key] < vb[key] ? -1 : 1;
    }
    return comparePrerelease(va.prerelease, vb.prerelease);
}

/** ¿Es `candidate` más nueva que `current`? Para el aviso de "hay actualización". */
export function isNewerVersion(candidate: string, current: string): boolean {
    return compareVersions(candidate, current) > 0;
}

/** Ordena versiones de menor a mayor (o al revés con `desc`), sin tocar el original. */
export function sortVersions(versions: readonly string[], desc = false): string[] {
    return [...versions].sort((a, b) => (desc ? -compareVersions(a, b) : compareVersions(a, b)));
}
