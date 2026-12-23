import { targetValence } from "@atomia/chem";
export interface SandboxParticle { id: number; element: string; x: number; y: number; vx: number; vy: number; }
export interface SandboxBond { a: number; b: number; }
export interface SandboxState { width: number; height: number; particles: SandboxParticle[]; bonds: SandboxBond[]; nextId: number; seed: number; }
export interface SandboxParams { heat: number; gravity: number; }
const ELEMENT_RADIUS: Record<string, number> = { H: 7, C: 10, N: 9, O: 9, Cl: 11, Na: 11 };
const ELEMENTS = ["H", "C", "N", "O", "Cl", "Na"];
export const SANDBOX_MAX_PARTICLES = 220;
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
  const state: SandboxState = { width, height, particles: [], bonds: [], nextId: 1, seed };
  for (let i = 0; i < count; i++) {
    const element = ELEMENTS[Math.floor(rand(state) * ELEMENTS.length)];
    addSandboxParticle(state, element, 20 + rand(state) * Math.max(1, width - 40), 20 + rand(state) * Math.max(1, height - 40));
  }
  return state;
}
export function stepSandbox(state: SandboxState, dt: number, params: SandboxParams): SandboxState {
  const step = Math.min(0.05, Math.max(0, dt));
  if (step === 0) return state;
  const heat = Math.max(0, Math.min(1, params.heat));
  const gravity = Math.max(0, Math.min(1, params.gravity));
  const { particles, bonds, width, height } = state;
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
    if (p.x < r) { p.x = r; p.vx = Math.abs(p.vx) * 0.8; }
    if (p.x > width - r) { p.x = width - r; p.vx = -Math.abs(p.vx) * 0.8; }
    if (p.y < r) { p.y = r; p.vy = Math.abs(p.vy) * 0.8; }
    if (p.y > height - r) { p.y = height - r; p.vy = -Math.abs(p.vy) * 0.8; }
  }
  const maxBonds = new Map<number, number>();
  for (const p of particles) maxBonds.set(p.id, maxBondsFor(p.element));
  // Graceful degradation: above the degrade threshold, check every other pair with a deterministic stride.
  const pairStride = particles.length > SANDBOX_MINIMAL_AT ? 2 : 1;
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
      if (heat < 0.62 && dist < 34) {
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
