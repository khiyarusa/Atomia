export interface AtomVisual {
  element: string; color?: string; position: [number, number, number]; radius?: number; label?: string;
  charge?: number; lonePairs?: number; ghost?: boolean;
  /** Stage 72 atom-study data (plan §3.2): protons = Z, common-isotope neutrons, shell occupancy. */
  atomicNumber?: number; neutrons?: number; electronShells?: number[]; excited?: boolean;
}
export interface BondVisual { a: number; b: number; order?: 1 | 2 | 3; aromatic?: boolean; dative?: boolean; color?: string; }
export interface MoleculeVisual { atoms: AtomVisual[]; bonds: BondVisual[]; }
export interface RendererStats { drawCalls: number; triangles: number; geometries: number; textures: number; }
export type MoleculeRepresentation = "ball-stick" | "space-filling" | "stick";
export interface RendererOptions {
  reducedMotion?: boolean; autoRotate?: boolean; onQualityChange?: (tier: string) => void;
  onAtomClick?: (index: number) => void; onSnapBond?: (from: number, to: number) => void;
  onContextLost?: () => void; onHoverAtom?: (index: number | null) => void;
  showLabels?: boolean; showOrbitals?: boolean; showParticles?: boolean; showCloud?: boolean;
  accentColor?: string;
  interactive?: boolean; quality?: "low" | "medium" | "high" | "ultra";
  representation?: MoleculeRepresentation;
}
export interface MoleculeRenderer {
  setMolecule(visual: MoleculeVisual): void;
  setSelected(index: number | null): void;
  setQuality(tier: "low" | "medium" | "high" | "ultra", manual?: boolean): void;
  getQuality(): string;
  setOrbitals(enabled: boolean): void;
  setParticles(enabled: boolean): void;
  setCloud(enabled: boolean): void;
  setRepresentation?(mode: MoleculeRepresentation): void;
  setLife(enabled: boolean): void;
  setTemperature(value: number): void;
  resetView(): void;
  resize(): void;
  setHover?(index: number | null): void;
  setAccent?(color: string | null): void;
  orbit?(deltaAzimuth: number, deltaPolar: number): void;
  zoom?(factor: number): void;
  shake?(): void;
  getStats?(): RendererStats;
  captureImage?(): string;
  dispose(): void;
}
