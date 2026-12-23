export interface AtomVisual {
  element: string; color?: string; position: [number, number, number]; radius?: number; label?: string;
}
export interface BondVisual { a: number; b: number; order?: 1 | 2 | 3; color?: string; }
export interface MoleculeVisual { atoms: AtomVisual[]; bonds: BondVisual[]; }
export interface RendererOptions {
  reducedMotion?: boolean; autoRotate?: boolean; onQualityChange?: (tier: string) => void;
}
export interface MoleculeRenderer {
  setMolecule(visual: MoleculeVisual): void;
  setQuality(tier: "low" | "medium" | "high" | "ultra"): void;
  getQuality(): string;
  resize(): void;
  dispose(): void;
}
