export interface AtomVisual {
  element: string; color?: string; position: [number, number, number]; radius?: number; label?: string;
  charge?: number; lonePairs?: number;
}
export interface BondVisual { a: number; b: number; order?: 1 | 2 | 3; aromatic?: boolean; color?: string; }
export interface MoleculeVisual { atoms: AtomVisual[]; bonds: BondVisual[]; }
export interface RendererOptions {
  reducedMotion?: boolean; autoRotate?: boolean; onQualityChange?: (tier: string) => void;
  onAtomClick?: (index: number) => void; onSnapBond?: (from: number, to: number) => void;
  onContextLost?: () => void;
}
export interface MoleculeRenderer {
  setMolecule(visual: MoleculeVisual): void;
  setSelected(index: number | null): void;
  setQuality(tier: "low" | "medium" | "high" | "ultra", manual?: boolean): void;
  getQuality(): string;
  setOrbitals(enabled: boolean): void;
  setParticles(enabled: boolean): void;
  setCloud(enabled: boolean): void;
  setLife(enabled: boolean): void;
  setTemperature(value: number): void;
  resetView(): void;
  resize(): void;
  dispose(): void;
}
