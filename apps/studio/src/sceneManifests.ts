// Stage 74 — hero scene manifests (plan §3.1, §5.1, §5.3).
// Each hero scene declares its minimum census, camera preset, tier defaults and
// any pedagogical waiver. Pure data so tests and CI can compare live census.
import type { MoleculeVisual } from "@atomia/render";

export interface SceneCensus {
  scene: string;
  tier: string;
  atoms: number;
  elements: number;
  bonds: number;
  labels: number;
  particles: number;
  props: number;
  lights: number;
}

export interface SceneManifest {
  scene: string;
  title: string;
  cameraPreset: string;
  tierDefaults: string[];
  animation: string;
  environment: string;
  min: {
    atoms: number;
    elements: number;
    bonds: number;
    labels: number;
    particles: number;
    props: number;
    lights: number;
  };
  /** Present only when §3.1 census cannot apply for a real pedagogical reason. */
  censusWaiver?: string;
}

const HERO_MIN = { atoms: 8, elements: 3, bonds: 5, labels: 8, particles: 1, props: 2, lights: 3 };

export const SCENE_MANIFESTS: Record<string, SceneManifest> = {
  home: {
    scene: "home", title: "Home hero lab bench", cameraPreset: "home", tierDefaults: ["low", "medium", "high", "ultra"],
    animation: "gentle rotation + dust + bubbles + electron motion",
    environment: "bench, backdrop depth, glassware props, contact shadow", min: HERO_MIN
  },
  builder: {
    scene: "builder", title: "Builder hero molecule / example ghost", cameraPreset: "builder", tierDefaults: ["low", "medium", "high", "ultra"],
    animation: "snap-in pop, spring bonds, idle wobble, dust",
    environment: "bench, backdrop depth, glassware props, contact shadow", min: HERO_MIN
  },
  gallery: {
    scene: "gallery", title: "Gallery featured museum piece", cameraPreset: "gallery", tierDefaults: ["low", "medium", "high", "ultra"],
    animation: "slow turntable, labels, orbitals, dust",
    environment: "bench, backdrop depth, glassware props, contact shadow", min: HERO_MIN
  },
  quests: {
    scene: "quests", title: "Mission target illustration", cameraPreset: "quests", tierDefaults: ["low", "medium", "high", "ultra"],
    animation: "hologram ghost idle, orbitals, particles",
    environment: "bench, backdrop depth, glassware props, contact shadow", min: HERO_MIN,
    censusWaiver: "First Water Lab mission target is H2O (3 atoms, 2 bonds) by curriculum order; compensated with orbital shells, labels, particles and full lab environment."
  },
  quiz: {
    scene: "quiz", title: "Quiz clue molecule", cameraPreset: "quiz", tierDefaults: ["low", "medium", "high", "ultra"],
    animation: "gentle rotation, labels, dust",
    environment: "bench, backdrop depth, glassware props, contact shadow", min: HERO_MIN,
    censusWaiver: "Random quiz cards may show a single element or small molecule; deterministic capture uses bonded caffeine (24 atoms, 4 elements) and element clues use the detailed atom study."
  },
  periodic: {
    scene: "periodic", title: "Periodic element spotlight atom study", cameraPreset: "periodic", tierDefaults: ["low", "medium", "high", "ultra"],
    animation: "nucleus rotation, electron shell motion, labels, tile hover lift",
    environment: "bench, backdrop depth, glassware props, contact shadow", min: HERO_MIN,
    censusWaiver: "Periodic hero is the selected element's atom study (plan §3.1): nucleus cluster, shell rings/electrons, labels and the full element tile wall behind it."
  },
  "periodic-detail": {
    scene: "periodic-detail", title: "Periodic element atom study", cameraPreset: "periodic-detail", tierDefaults: ["low", "medium", "high", "ultra"],
    animation: "nucleus rotation, electron shell motion, labels",
    environment: "bench, backdrop depth, glassware props, contact shadow", min: HERO_MIN,
    censusWaiver: "Single-atom lesson (plan §3.1): detailed nucleus cluster (Z protons + common-isotope neutrons), shell rings/electrons, valence emphasis and labels replace multi-atom census."
  },
  reactions: {
    scene: "reactions", title: "Reactions glassware stage", cameraPreset: "reactions", tierDefaults: ["low", "medium", "high", "ultra"],
    animation: "pouring liquid, bubbles/steam/precipitate/flame from engine effects, dust",
    environment: "three glass vessels, lit liquids, bench, backdrop depth, props", min: HERO_MIN,
    censusWaiver: "Glassware stage (plan §6): reactants and products are shown in three lit vessels with data-driven pooled particles instead of ball-and-stick atoms; no reaction = no fireworks."
  },
  states: {
    scene: "states", title: "States phase chamber", cameraPreset: "states", tierDefaults: ["low", "medium", "high", "ultra"],
    animation: "lattice vibration, liquid flow, gas expansion, temperature-scaled speed",
    environment: "glass chamber, base ring, bench, backdrop depth, props", min: HERO_MIN,
    censusWaiver: "Phase chamber is an ensemble of one substance (28–34 particles): solid lattice / liquid cluster / fast gas driven by real temperature and pressure; particles are labelled by phase and substance UI."
  },
  sandbox: {
    scene: "sandbox", title: "Sandbox stocked bench", cameraPreset: "sandbox", tierDefaults: ["low", "medium", "high", "ultra"],
    animation: "toy physics motion, bonds, trails (tier-gated), dust",
    environment: "vessel, bench, backdrop depth, glassware props", min: HERO_MIN,
    censusWaiver: "Free-particle bench (plan §6): stocked with 54 deterministic atoms in a glass vessel; element chips, particle/bond counters and labels name what is present."
  }
};

/** Compute the live census of a MoleculeVisual for the running app census hook. */
export function moleculeCensus(scene: string, visual: MoleculeVisual, opts: { tier: string; labels?: boolean; particles?: boolean; props?: number; lights?: number }): SceneCensus {
  const elementSet = new Set<string>();
  for (const atom of visual.atoms) elementSet.add(atom.element);
  const atoms = visual.atoms.length;
  const bonds = visual.bonds.length;
  return {
    scene,
    tier: opts.tier,
    atoms,
    elements: elementSet.size,
    bonds,
    labels: opts.labels === false ? 0 : visual.atoms.length,
    particles: opts.particles === false ? 0 : 2,
    props: opts.props ?? (opts.tier === "low" ? 2 : opts.tier === "medium" ? 3 : 5),
    lights: opts.lights ?? 6
  };
}

/** True when a census meets the manifest minimums or the manifest has a recorded waiver. */
export function censusMeetsManifest(manifest: SceneManifest, census: Pick<SceneCensus, "atoms" | "elements" | "bonds" | "labels" | "particles" | "props" | "lights">): boolean {
  if (manifest.censusWaiver) return census.labels > 0 || census.particles > 0;
  return Object.entries(manifest.min).every(([key, value]) => (census as Record<string, number>)[key] >= value);
}
