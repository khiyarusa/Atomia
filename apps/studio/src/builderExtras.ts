import type { Lang } from "@atomia/ui";

export interface FormulaToken { key: string; symbol: string; count: string; }

/** Split a Hill formula into animated tokens (H2O → H,2 · O). Never invents counts. */
export function formulaTokens(formula: string): FormulaToken[] {
  const tokens: FormulaToken[] = [];
  const clean = formula.trim();
  if (!clean) return tokens;
  const pattern = /([A-Z][a-z]?)(\d*)/g;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = pattern.exec(clean)) !== null) {
    tokens.push({ key: `${index}-${match[1]}-${match[2]}`, symbol: match[1], count: match[2] });
    index++;
  }
  if (tokens.length === 0) return [{ key: `raw-${clean}`, symbol: clean, count: "" }];
  return tokens;
}

export interface PaletteInfo { symbol: string; name: { en: string; fa: string } }
export function filterPalette(palette: string[], query: string, lookup: (symbol: string) => PaletteInfo | undefined, lang: Lang): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return palette;
  return palette.filter((symbol) => {
    const info = lookup(symbol);
    return symbol.toLowerCase().includes(q) || (info ? (info.name.en.toLowerCase().includes(q) || info.name.fa.includes(query.trim())) : false);
  });
}

export const RECENT_ATOMS_KEY = "atomia.builder.recents.v1";
export function loadRecentAtoms(): string[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_ATOMS_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((item): item is string => typeof item === "string" && item.length > 0 && item.length <= 3).slice(0, 6) : [];
  } catch { return []; }
}
export function recordRecentAtom(symbol: string, max = 6): string[] {
  const next = [symbol, ...loadRecentAtoms().filter((item) => item !== symbol)].slice(0, max);
  if (typeof localStorage !== "undefined") {
    try { localStorage.setItem(RECENT_ATOMS_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  }
  return next;
}

/** Share of atoms whose valence is currently satisfied (0–100), rounded. */
export function valencePercent(statuses: Array<{ satisfied: boolean }>): number {
  if (statuses.length === 0) return 0;
  return Math.round((statuses.filter((status) => status.satisfied).length / statuses.length) * 100);
}
