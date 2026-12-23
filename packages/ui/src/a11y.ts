function channel(value: number): number { const srgb = value / 255; return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4); }
export function luminance(hex: string): number {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16); const g = Number.parseInt(clean.slice(2, 4), 16); const b = Number.parseInt(clean.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
export function contrastRatio(foreground: string, background: string): number {
  const a = luminance(foreground); const b = luminance(background);
  const lighter = Math.max(a, b); const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}
export const THEME_COLORS = { background: "#0b1020", panel: "#162038", text: "#eef2ff", muted: "#a8b3cf", build: "#38bdf8", react: "#f97316", explore: "#a78bfa", success: "#34d399", danger: "#f87171" } as const;
export const LIGHT_THEME_COLORS = { background: "#f4f7fb", panel: "#ffffff", text: "#0f172a", muted: "#475569", build: "#0369a1", react: "#c2410c", explore: "#6d28d9", success: "#047857", danger: "#b91c1c" } as const;
export function meetsAA(foreground: string, background: string): boolean { return contrastRatio(foreground, background) >= 4.5; }
