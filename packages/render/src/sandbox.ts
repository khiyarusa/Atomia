import { targetValence } from "@atomia/chem";
export interface SandboxParticle { id: number; element: string; x: number; y: number; vx: number; vy: number; }
export interface SandboxBond { a: number; b: number; }
export type SandboxContainer = "beaker" | "flask" | "tube" | "petri";
export const SANDBOX_CONTAINERS: SandboxContainer[] = ["beaker", "flask", "tube", "petri"];
export interface SandboxState {
  width: number; height: number; particles: SandboxParticle[]; bonds: SandboxBond[]; nextId: number; seed: number;
  container?: SandboxContainer; catalyst?: boolean; pressure?: number;
}
export interface SandboxParams { heat: number; gravity: number; }
const ELEMENT_RADIUS: Record<string, number> = { H: 7, C: 10, N: 9, O: 9, Cl: 11, Na: 11, S: 11, K: 11, Ca: 11, Mg: 10, Fe: 11, Cu: 11, He: 7, Ne: 8, Ar: 9 };
const ELEMENTS = ["H", "C", "N", "O", "Cl", "Na"];
export const SANDBOX_MAX_PARTICLES = 360;
export const SANDBOX_DEGRADE_AT = 120;
export const SANDBOX_MINIMAL_AT = 180;
export function sandboxQualityLevel(state: SandboxState): "full" | "reduced" | "minimal" {
  if (state.particles.length >= SANDBOX_MINIMAL_AT) return "minimal";
  if (state.particles.length > SANDBOX_DEGRADE_AT) return "reduced";
  return "full";
}
function rand(state: SandboxState): number {
  state.seed = (state.seed + 0x6d2b79f5) | 0;
  let t = state.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function particleRadius(element: string): number { return ELEMENT_RADIUS[element] ?? 10; }
export function maxBondsFor(element: string): number { return Math.max(0, targetValence(element, 0)); }
export function hasBond(state: SandboxState, a: number, b: number): boolean { return state.bonds.some((bond) => (bond.a === a && bond.b === b) || (bond.a === b && bond.b === a)); }
export function bondCount(state: SandboxState, id: number): number { return state.bonds.reduce((count, bond) => count + (bond.a === id || bond.b === id ? 1 : 0), 0); }
export function addSandboxParticle(state: SandboxState, element: string, x = 30 + rand(state) * Math.max(1, state.width - 60), y = 30 + rand(state) * Math.max(1, state.height - 60)): SandboxParticle {
  const particle: SandboxParticle = { id: state.nextId++, element, x, y, vx: (rand(state) - 0.5) * 80, vy: (rand(state) - 0.5) * 80 };
  state.particles.push(particle);
  return particle;
}
export function createSandbox(width: number, height: number, count = 48, seed = 12345): SandboxState {
  const state: SandboxState = { width, height, particles: [], bonds: [], nextId: 1, seed, container: "beaker", catalyst: false, pressure: 1 };
  for (let i = 0; i < count; i++) {
    const element = ELEMENTS[Math.floor(rand(state) * ELEMENTS.length)];
    addSandboxParticle(state, element, 20 + rand(state) * Math.max(1, width - 40), 20 + rand(state) * Math.max(1, height - 40));
  }
  return state;
}

/** Inner glass walls for each container type; pressure squeezes the walls inward. */
export function sandboxBounds(state: SandboxState): { left: number; right: number; top: number; bottom: number } {
  const w = state.width; const h = state.height;
  const container = state.container ?? "beaker";
  let left = w * 0.05; let right = w * 0.95; let top = h * 0.05; let bottom = h * 0.95;
  if (container === "flask") { const t = Math.min(w, h) * 0.12; left = w * 0.5 - (w * 0.42 - t * 0.4); right = w * 0.5 + (w * 0.42 - t * 0.4); top = h * 0.10; bottom = h * 0.93; }
  else if (container === "tube") { left = w * 0.30; right = w * 0.70; top = h * 0.06; bottom = h * 0.95; }
  else if (container === "petri") { left = w * 0.10; right = w * 0.90; top = h * 0.36; bottom = h * 0.92; }
  const pressure = Math.max(0.5, Math.min(2.5, state.pressure ?? 1));
  const squeeze = (pressure - 1) * Math.min(w, h) * 0.06;
  left += Math.max(0, squeeze); right -= Math.max(0, squeeze); top += Math.max(0, squeeze * 0.6); bottom -= Math.max(0, squeeze * 0.6);
  if (right - left < 40) { const mid = w / 2; left = mid - 20; right = mid + 20; }
  if (bottom - top < 40) { const mid = h / 2; top = mid - 20; bottom = mid + 20; }
  return { left, right, top, bottom };
}
export function stepSandbox(state: SandboxState, dt: number, params: SandboxParams): SandboxState {
  const step = Math.min(0.05, Math.max(0, dt));
  if (step === 0) return state;
  const heat = Math.max(0, Math.min(1, params.heat));
  const gravity = Math.max(0, Math.min(1, params.gravity));
  const { particles, bonds, width, height } = state;
  const bounds = sandboxBounds(state);
  const byId = new Map(particles.map((p) => [p.id, p]));
  const pairKey = (a: number, b: number) => (a < b ? `${a}:${b}` : `${b}:${a}`);
  const bondSet = new Set<string>();
  const valenceUsed = new Map<number, number>();
  const dropBond = (index: number) => {
    const [removed] = bonds.splice(index, 1);
    if (!removed) return;
    bondSet.delete(pairKey(removed.a, removed.b));
    valenceUsed.set(removed.a, Math.max(0, (valenceUsed.get(removed.a) ?? 1) - 1));
    valenceUsed.set(removed.b, Math.max(0, (valenceUsed.get(removed.b) ?? 1) - 1));
  };
  for (const bond of bonds) {
    bondSet.add(pairKey(bond.a, bond.b));
    valenceUsed.set(bond.a, (valenceUsed.get(bond.a) ?? 0) + 1);
    valenceUsed.set(bond.b, (valenceUsed.get(bond.b) ?? 0) + 1);
  }
  for (let i = bonds.length - 1; i >= 0; i--) {
    const bond = bonds[i];
    const pa = byId.get(bond.a);
    const pb = byId.get(bond.b);
    if (!pa || !pb) { dropBond(i); continue; }
    const dist = Math.hypot(pa.x - pb.x, pa.y - pb.y);
    if (dist > 90 || (heat > 0.8 && dist > 46 && rand(state) < 0.02)) dropBond(i);
  }
  for (const bond of bonds) {
    const pa = byId.get(bond.a);
    const pb = byId.get(bond.b);
    if (!pa || !pb) continue;
    const dx = pb.x - pa.x; const dy = pb.y - pa.y;
    const dist = Math.hypot(dx, dy) || 1;
    const force = (dist - 30) * 6;
    const nx = dx / dist; const ny = dy / dist;
    pa.vx += nx * force * step; pa.vy += ny * force * step;
    pb.vx -= nx * force * step; pb.vy -= ny * force * step;
  }
  for (const p of particles) {
    if (heat > 0) { const kick = heat * 120 * step; p.vx += (rand(state) - 0.5) * kick; p.vy += (rand(state) - 0.5) * kick; }
    p.vy += gravity * 220 * step;
    const damping = 1 - Math.min(0.08, (0.6 + heat * 2.5) * step);
    p.vx *= damping; p.vy *= damping;
    p.x += p.vx * step; p.y += p.vy * step;
    const r = particleRadius(p.element);
    if (p.x < bounds.left + r) { p.x = bounds.left + r; p.vx = Math.abs(p.vx) * 0.8; }
    if (p.x > bounds.right - r) { p.x = bounds.right - r; p.vx = -Math.abs(p.vx) * 0.8; }
    if (p.y < bounds.top + r) { p.y = bounds.top + r; p.vy = Math.abs(p.vy) * 0.8; }
    if (p.y > bounds.bottom - r) { p.y = bounds.bottom - r; p.vy = -Math.abs(p.vy) * 0.8; }
  }
  const maxBonds = new Map<number, number>();
  for (const p of particles) maxBonds.set(p.id, maxBondsFor(p.element));
  // Graceful degradation: above the degrade threshold, check every other pair with a deterministic stride.
  const pairStride = particles.length > 280 ? 4 : particles.length > SANDBOX_MINIMAL_AT ? 2 : 1;
  for (let i = 0; i < particles.length; i++) {
    const a = particles[i]; const ra = particleRadius(a.element);
    for (let j = i + 1; j < particles.length; j += (i % 2 === 0 ? 1 : pairStride)) {
      const b = particles[j]; const rb = particleRadius(b.element);
      const dx = b.x - a.x; const dy = b.y - a.y;
      const minDist = ra + rb; const dist = Math.hypot(dx, dy) || 0.001;
      if (dist < minDist) {
        const nx = dx / dist; const ny = dy / dist;
        const overlap = (minDist - dist) / 2;
        a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
        const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (relative < 0) {
          const impulse = relative * 0.9;
          a.vx += nx * impulse; a.vy += ny * impulse; b.vx -= nx * impulse; b.vy -= ny * impulse;
        }
      }
      const bondLimit = state.catalyst ? Math.min(0.95, 0.78 + heat * 0.15) : 0.62;
      const bondDistance = state.catalyst ? 38 : 34;
      if (heat < bondLimit && dist < bondDistance) {
        const key = pairKey(a.id, b.id);
        if (!bondSet.has(key) && (valenceUsed.get(a.id) ?? 0) < (maxBonds.get(a.id) ?? 0) && (valenceUsed.get(b.id) ?? 0) < (maxBonds.get(b.id) ?? 0)) {
          bonds.push({ a: a.id, b: b.id });
          bondSet.add(key);
          valenceUsed.set(a.id, (valenceUsed.get(a.id) ?? 0) + 1);
          valenceUsed.set(b.id, (valenceUsed.get(b.id) ?? 0) + 1);
        }
      }
    }
  }
  return state;
}
export function resetSandboxState(state: SandboxState, count = 48): SandboxState {
  const fresh = createSandbox(state.width, state.height, count, state.seed + 1);
  state.particles = fresh.particles; state.bonds = []; state.nextId = fresh.nextId; state.seed = fresh.seed;
  state.container = state.container ?? "beaker"; state.catalyst = false; state.pressure = 1;
  return state;
}
export function sandboxAverageSpeed(state: SandboxState): number {
  if (state.particles.length === 0) return 0;
  return state.particles.reduce((sum, p) => sum + Math.hypot(p.vx, p.vy), 0) / state.particles.length;
}

export function removeLastSandboxParticle(state: SandboxState): SandboxParticle | null {
  const particle = state.particles.pop();
  if (!particle) return null;
  for (let i = state.bonds.length - 1; i >= 0; i--) {
    if (state.bonds[i].a === particle.id || state.bonds[i].b === particle.id) state.bonds.splice(i, 1);
  }
  return particle;
}

export function hasBondBetweenElements(state: SandboxState, first: string, second: string): boolean {
  const byId = new Map(state.particles.map((p) => [p.id, p]));
  return state.bonds.some((bond) => {
    const a = byId.get(bond.a); const b = byId.get(bond.b);
    if (!a || !b) return false;
    return (a.element === first && b.element === second) || (a.element === second && b.element === first);
  });
}

// --- Stage 43 — open sandbox tools, containers, pressure and serializable snapshots ---
export interface SandboxSnapshot {
  width: number; height: number; nextId: number; seed: number;
  particles: SandboxParticle[]; bonds: SandboxBond[];
  container: SandboxContainer; catalyst: boolean; pressure: number;
}
export function snapshotSandbox(state: SandboxState): SandboxSnapshot {
  return {
    width: state.width, height: state.height, nextId: state.nextId, seed: state.seed,
    particles: state.particles.map((p) => ({ ...p })), bonds: state.bonds.map((b) => ({ ...b })),
    container: state.container ?? "beaker", catalyst: Boolean(state.catalyst), pressure: state.pressure ?? 1
  };
}
/** Restore in place when the snapshot matches the canvas size, otherwise rebuild fields safely. */
export function restoreSandboxSnapshot(state: SandboxState, snapshot: SandboxSnapshot): SandboxState {
  state.width = snapshot.width > 0 ? snapshot.width : state.width;
  state.height = snapshot.height > 0 ? snapshot.height : state.height;
  state.particles = snapshot.particles.map((p) => ({ ...p }));
  state.bonds = snapshot.bonds.filter((b) => state.particles.some((p) => p.id === b.a) && state.particles.some((p) => p.id === b.b)).map((b) => ({ ...b }));
  state.nextId = Math.max(snapshot.nextId, ...state.particles.map((p) => p.id + 1), 1);
  state.seed = snapshot.seed;
  state.container = SANDBOX_CONTAINERS.includes(snapshot.container) ? snapshot.container : "beaker";
  state.catalyst = Boolean(snapshot.catalyst);
  state.pressure = Math.max(0.5, Math.min(2.5, Number.isFinite(snapshot.pressure) ? snapshot.pressure : 1));
  return state;
}
export function setSandboxContainer(state: SandboxState, container: SandboxContainer): SandboxState {
  state.container = SANDBOX_CONTAINERS.includes(container) ? container : "beaker";
  const bounds = sandboxBounds(state);
  for (const p of state.particles) {
    const r = particleRadius(p.element);
    p.x = Math.max(bounds.left + r, Math.min(bounds.right - r, p.x));
    p.y = Math.max(bounds.top + r, Math.min(bounds.bottom - r, p.y));
  }
  return state;
}
export function stirSandbox(state: SandboxState, strength = 1): SandboxState {
  const cx = state.width / 2; const cy = state.height / 2;
  for (const p of state.particles) {
    const dx = p.x - cx; const dy = p.y - cy;
    const len = Math.hypot(dx, dy) || 1;
    const swirl = 90 * strength;
    p.vx += (-dy / len) * swirl + (dx / len) * 12 * strength;
    p.vy += (dx / len) * swirl + (dy / len) * 12 * strength;
  }
  return state;
}
export function shakeSandbox(state: SandboxState, strength = 1): SandboxState {
  for (const p of state.particles) {
    p.vx += (rand(state) - 0.5) * 220 * strength;
    p.vy += (rand(state) - 0.5) * 220 * strength;
  }
  return state;
}
export function exciteSandbox(state: SandboxState, strength = 0.4): SandboxState {
  for (const p of state.particles) {
    p.vx += (rand(state) - 0.5) * 90 * strength;
    p.vy += (rand(state) - 0.5) * 90 * strength;
  }
  return state;
}
export function filterSandbox(state: SandboxState, element: string): number {
  const removedIds = new Set(state.particles.filter((p) => p.element === element).map((p) => p.id));
  if (removedIds.size === 0) return 0;
  state.particles = state.particles.filter((p) => !removedIds.has(p.id));
  state.bonds = state.bonds.filter((b) => !removedIds.has(b.a) && !removedIds.has(b.b));
  return removedIds.size;
}
export function evaporateSandbox(state: SandboxState): number {
  if (state.particles.length === 0) return 0;
  const sorted = state.particles.slice().sort((a, b) => Math.hypot(b.vx, b.vy) - Math.hypot(a.vx, a.vy));
  const removeCount = Math.max(1, Math.round(state.particles.length * 0.1));
  const removedIds = new Set(sorted.slice(0, removeCount).map((p) => p.id));
  state.particles = state.particles.filter((p) => !removedIds.has(p.id));
  state.bonds = state.bonds.filter((b) => !removedIds.has(b.a) && !removedIds.has(b.b));
  return removedIds.size;
}
export function crystallizeSandbox(state: SandboxState): SandboxState {
  for (const p of state.particles) {
    p.vx = (rand(state) - 0.5) * 10;
    p.vy = (rand(state) - 0.5) * 10;
  }
  return state;
}
/** Toy electrolysis: pushes particles in opposite directions and releases up to two bonds. */
export function electrolyzeSandbox(state: SandboxState): number {
  for (const p of state.particles) {
    const direction = p.id % 2 === 0 ? 1 : -1;
    p.vx += direction * 150;
    p.vy += (rand(state) - 0.5) * 40;
  }
  let released = 0;
  for (let i = state.bonds.length - 1; i >= 0 && released < 2; i--) {
    const bond = state.bonds[i];
    const a = state.particles.find((p) => p.id === bond.a);
    const b = state.particles.find((p) => p.id === bond.b);
    if (a && b && (a.element === "Na" || b.element === "Na" || a.element === "Cl" || b.element === "Cl")) {
      state.bonds.splice(i, 1); released++;
    }
  }
  return released;
}
export function pourSandbox(state: SandboxState, element: string, count = 5): number {
  let added = 0;
  for (let i = 0; i < count && state.particles.length < SANDBOX_MAX_PARTICLES; i++) {
    addSandboxParticle(state, element);
    added++;
  }
  return added;
}
export function sandboxComposition(state: SandboxState): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of state.particles) counts[p.element] = (counts[p.element] ?? 0) + 1;
  return counts;
}
