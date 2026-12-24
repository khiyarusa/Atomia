// Stage 71 — v7 material library (plan §4.1).
// One place for element materials (CPK-inspired colour + class-based
// roughness/metalness/clearcoat), bond, glass, bench, backdrop and particle
// sprites. Documented in docs/rendering-v7.md (colour table + deviations).
import * as THREE from "three";

export type ElementMaterialClass = "metal" | "transition-metal" | "metalloid" | "nonmetal" | "halogen" | "noble-gas" | "lanthanide" | "actinide" | "unknown";

export interface ElementMaterialSpec {
  symbol: string; materialClass: ElementMaterialClass; color: string;
  roughness: number; metalness: number; clearcoat: number; clearcoatRoughness: number;
  envMapIntensity: number; emissiveIntensity: number;
}

/** CPK-inspired palette (same values used by the renderer/app; documented deviations in docs/rendering-v7.md). */
export const V7_ELEMENT_COLORS: Record<string, string> = {
  H: "#ffffff", He: "#d9ffff", Li: "#cc80ff", Be: "#c2ff00", B: "#ffb5b5",
  C: "#909090", N: "#3050f8", O: "#ff0d0d", F: "#90e050", Ne: "#b3e3f5",
  Na: "#ab5cf2", Mg: "#8aff00", Al: "#bfa6a6", Si: "#f0c8a0", P: "#ff8000",
  S: "#ffff30", Cl: "#1ff01f", Ar: "#80d1e3", K: "#8f40d4", Ca: "#3dff00",
  Ti: "#bfc2c7", Cr: "#8a99c7", Mn: "#9c7ac7", Fe: "#e06633", Co: "#f090a0",
  Ni: "#50d050", Cu: "#c88033", Zn: "#7d80b0", Br: "#a62929", Ag: "#c0c0c0",
  I: "#940094", Xe: "#429eb0", Ba: "#00c900", W: "#2194d6", Pt: "#d0d0e0",
  Au: "#ffd123", Hg: "#b8b8d0", Pb: "#575961", U: "#008fff"
};

const CATEGORY_COLORS: Record<string, string> = {
  "alkali-metal": "#f472b6", "alkaline-earth": "#fb923c", "transition-metal": "#60a5fa",
  "post-transition-metal": "#94a3b8", metalloid: "#2dd4bf", nonmetal: "#4ade80",
  halogen: "#facc15", "noble-gas": "#a78bfa", lanthanide: "#c084fc", actinide: "#f87171", unknown: "#64748b"
};
const NOBLE = new Set(["He", "Ne", "Ar", "Kr", "Xe", "Rn", "Og"]);
const HALOGENS = new Set(["F", "Cl", "Br", "I", "At", "Ts"]);
const METALLOIDS = new Set(["B", "Si", "Ge", "As", "Sb", "Te", "Po"]);
const NONMETALS = new Set(["H", "C", "N", "O", "P", "S", "Se"]);
const METALS = new Set(["Li", "Be", "Na", "Mg", "Al", "K", "Ca", "Sc", "Ti", "V", "Cr", "Mn", "Fe", "Co", "Ni", "Cu", "Zn", "Ga", "Rb", "Sr", "Y", "Zr", "Nb", "Mo", "Tc", "Ru", "Rh", "Pd", "Cd", "In", "Sn", "Cs", "Ba", "La", "Ce", "Pr", "Nd", "Pm", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb", "Lu", "Hf", "Ta", "W", "Re", "Os", "Ir", "Pt", "Au", "Hg", "Tl", "Pb", "Bi", "Po", "Fr", "Ra", "Ac", "Th", "Pa", "U", "Np", "Pu", "Am", "Cm", "Bk", "Cf", "Es", "Fm", "Md", "No", "Lr", "Rf", "Db", "Sg", "Bh", "Hs", "Mt", "Ds", "Rg", "Cn", "Nh", "Fl", "Mc", "Lv"]);

export function materialClassFor(symbol: string, category?: string): ElementMaterialClass {
  if (NOBLE.has(symbol) || category === "noble-gas") return "noble-gas";
  if (HALOGENS.has(symbol) || category === "halogen") return "halogen";
  if (symbol === "H" || NONMETALS.has(symbol) || category === "nonmetal") return "nonmetal";
  if (METALLOIDS.has(symbol) || category === "metalloid") return "metalloid";
  if (category === "lanthanide") return "lanthanide";
  if (category === "actinide") return "actinide";
  if (category === "transition-metal") return "transition-metal";
  if (METALS.has(symbol) || category === "alkali-metal" || category === "alkaline-earth" || category === "post-transition-metal") return "metal";
  return "unknown";
}

/** Per-class PBR tuning: metals glossy/reflective, gases soft, nonmetals satin. */
export const CLASS_PBR: Record<ElementMaterialClass, Omit<ElementMaterialSpec, "symbol" | "materialClass" | "color">> = {
  metal: { roughness: 0.2, metalness: 0.62, clearcoat: 0.9, clearcoatRoughness: 0.08, envMapIntensity: 2.1, emissiveIntensity: 0.52 },
  "transition-metal": { roughness: 0.22, metalness: 0.7, clearcoat: 0.95, clearcoatRoughness: 0.07, envMapIntensity: 2.2, emissiveIntensity: 0.5 },
  metalloid: { roughness: 0.28, metalness: 0.38, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.0, emissiveIntensity: 0.55 },
  nonmetal: { roughness: 0.24, metalness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.4, emissiveIntensity: 0.65 },
  halogen: { roughness: 0.3, metalness: 0.08, clearcoat: 0.9, clearcoatRoughness: 0.06, envMapIntensity: 2.0, emissiveIntensity: 0.58 },
  "noble-gas": { roughness: 0.38, metalness: 0.0, clearcoat: 0.75, clearcoatRoughness: 0.12, envMapIntensity: 1.8, emissiveIntensity: 0.62 },
  lanthanide: { roughness: 0.24, metalness: 0.55, clearcoat: 0.9, clearcoatRoughness: 0.08, envMapIntensity: 2.0, emissiveIntensity: 0.52 },
  actinide: { roughness: 0.26, metalness: 0.5, clearcoat: 0.88, clearcoatRoughness: 0.09, envMapIntensity: 2.0, emissiveIntensity: 0.54 },
  unknown: { roughness: 0.26, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.2, emissiveIntensity: 0.58 }
};

export function elementMaterialSpec(symbol: string, category?: string, overrideColor?: string): ElementMaterialSpec {
  const materialClass = materialClassFor(symbol, category);
  const color = overrideColor ?? V7_ELEMENT_COLORS[symbol] ?? CATEGORY_COLORS[category ?? ""] ?? "#94a3b8";
  return { symbol, materialClass, color, ...CLASS_PBR[materialClass] };
}

/** Deterministic procedural noise texture (sRGB/linear) — used as subtle bump/roughness map. */
export function makeProceduralNoiseTexture(size = 128, seed = 20261224): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(size, size);
  let s = seed >>> 0;
  const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  // Multi-octave value noise: coarse blobs + fine grain so spheres read as physical, not billiard balls.
  const grid = 8;
  const coarse = new Float32Array((grid + 1) * (grid + 1));
  for (let i = 0; i < coarse.length; i++) coarse[i] = rand();
  const sample = (x: number, y: number) => {
    const gx = (x / size) * grid, gy = (y / size) * grid;
    const x0 = Math.floor(gx) % grid, y0 = Math.floor(gy) % grid;
    const x1 = x0 + 1, y1 = y0 + 1;
    const tx = gx - Math.floor(gx), ty = gy - Math.floor(gy);
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = coarse[y0 * (grid + 1) + x0] * (1 - sx) + coarse[y0 * (grid + 1) + x1] * sx;
    const b = coarse[y1 * (grid + 1) + x0] * (1 - sx) + coarse[y1 * (grid + 1) + x1] * sx;
    return a * (1 - sy) + b * sy;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = Math.max(0, Math.min(255, Math.round((sample(x, y) * 0.65 + rand() * 0.35) * 255)));
      const i = (y * size + x) * 4;
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

let sharedBump: THREE.CanvasTexture | null | undefined;
export function getSharedBumpTexture(): THREE.CanvasTexture | null {
  if (sharedBump === undefined) sharedBump = makeProceduralNoiseTexture(128);
  return sharedBump;
}

/** Shared glossy atom material (PBR physical clearcoat + procedural bump). */
export function createAtomMaterial(options: { emissiveIntensity?: number; envMapIntensity?: number; withBump?: boolean } = {}): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.14, metalness: 0.08, clearcoat: 1,
    clearcoatRoughness: 0.035, envMapIntensity: options.envMapIntensity ?? 2.4,
    emissive: 0xffffff, emissiveIntensity: options.emissiveIntensity ?? 0.65
  });
  if (options.withBump !== false) {
    const bump = getSharedBumpTexture();
    if (bump) { mat.bumpMap = bump; mat.bumpScale = 0.035; mat.roughnessMap = bump; }
  }
  return mat;
}

export function createBondMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: "#cbd5e1", emissive: new THREE.Color("#7dd3fc"), emissiveIntensity: 0, roughness: 0.28, metalness: 0.2, envMapIntensity: 1.05
  });
}

export function createGlassMaterial(theme: "night" | "day" = "night"): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0xbfe6ff, roughness: 0.06, metalness: 0, transparent: true,
    opacity: theme === "day" ? 0.3 : 0.24, envMapIntensity: 1.3, depthWrite: false
  });
}

export function createBenchMaterial(theme: "night" | "day" = "night"): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: theme === "day" ? 0x21376f : 0x101d3a, roughness: 0.3, metalness: 0.38, envMapIntensity: 0.95
  });
}

/** Honest library manifest used by docs/tests (one material entry per class). */
export function materialLibrarySummary(): Array<{ materialClass: ElementMaterialClass; roughness: number; metalness: number; clearcoat: number; emissive: boolean }> {
  return (Object.keys(CLASS_PBR) as ElementMaterialClass[]).map((materialClass) => ({
    materialClass, ...CLASS_PBR[materialClass], emissive: CLASS_PBR[materialClass].emissiveIntensity > 0
  }));
}
