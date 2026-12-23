// Stage 43 — experiment file validation + local save slots/autosave.
import { isKnownElement } from "@atomia/chem";
import { SANDBOX_CONTAINERS, SANDBOX_MAX_PARTICLES, type SandboxBond, type SandboxContainer, type SandboxParticle, type SandboxSnapshot } from "@atomia/render";

export interface ExperimentPayload {
  name: string;
  savedAt: number;
  snapshot: SandboxSnapshot;
  heat: number;
  gravity: number;
  notes?: string;
}
export interface SandboxSlot { id: string; name: string; savedAt: number; payload: ExperimentPayload; }

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}
function isSandboxContainer(value: unknown): value is SandboxContainer {
  return typeof value === "string" && (SANDBOX_CONTAINERS as string[]).includes(value);
}

/** Sanitises any raw object into a safe SandboxSnapshot, or returns null when unusable. */
export function sanitizeSnapshot(raw: unknown): SandboxSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<SandboxSnapshot> & { particles?: unknown; bonds?: unknown };
  if (!Array.isArray(candidate.particles) || !Array.isArray(candidate.bonds)) return null;
  if (candidate.particles.length > SANDBOX_MAX_PARTICLES) return null;
  const particles: SandboxParticle[] = [];
  const seenIds = new Set<number>();
  for (const item of candidate.particles) {
    if (!item || typeof item !== "object") return null;
    const p = item as Partial<SandboxParticle>;
    if (typeof p.element !== "string" || !isKnownElement(p.element)) return null;
    if (typeof p.id !== "number" || !Number.isFinite(p.id) || seenIds.has(p.id)) return null;
    if (![p.x, p.y, p.vx, p.vy].every((value) => typeof value === "number" && Number.isFinite(value))) return null;
    seenIds.add(p.id);
    particles.push({ id: p.id, element: p.element, x: p.x as number, y: p.y as number, vx: p.vx as number, vy: p.vy as number });
  }
  const bonds: SandboxBond[] = [];
  for (const item of candidate.bonds) {
    if (!item || typeof item !== "object") return null;
    const b = item as Partial<SandboxBond>;
    if (typeof b.a !== "number" || typeof b.b !== "number" || !seenIds.has(b.a) || !seenIds.has(b.b) || b.a === b.b) return null;
    bonds.push({ a: b.a, b: b.b });
  }
  const width = clampNumber(candidate.width, 120, 4000, 640);
  const height = clampNumber(candidate.height, 120, 4000, 420);
  const nextId = Math.max(clampNumber(candidate.nextId, 1, 100000, 1), ...particles.map((p) => p.id + 1));
  return {
    width, height, nextId, seed: clampNumber(candidate.seed, 1, 2147483646, 2024),
    particles, bonds,
    container: isSandboxContainer(candidate.container) ? candidate.container : "beaker",
    catalyst: candidate.catalyst === true,
    pressure: clampNumber(candidate.pressure, 0.5, 2.5, 1)
  };
}

export function sanitizePayload(raw: unknown): ExperimentPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<ExperimentPayload>;
  const snapshot = sanitizeSnapshot(candidate.snapshot);
  if (!snapshot) return null;
  const name = typeof candidate.name === "string" && candidate.name.trim().length > 0 ? candidate.name.trim().slice(0, 80) : "Experiment";
  return {
    name,
    savedAt: clampNumber(candidate.savedAt, 0, Number.MAX_SAFE_INTEGER, Date.now()),
    snapshot,
    heat: clampNumber(candidate.heat, 0, 1, 0.25),
    gravity: clampNumber(candidate.gravity, 0, 1, 0.15),
    notes: typeof candidate.notes === "string" ? candidate.notes.slice(0, 400) : undefined
  };
}

export function serializeExperimentFile(payload: ExperimentPayload): string {
  return JSON.stringify({ app: "Atomia", kind: "experiment", version: 1, ...payload }, null, 2);
}
export function parseExperimentFile(text: string): ExperimentPayload {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error("File is not valid JSON."); }
  if (!parsed || typeof parsed !== "object") throw new Error("This is not an Atomia experiment file.");
  const raw = parsed as { kind?: unknown; snapshot?: unknown; payload?: unknown };
  if (raw.kind !== "experiment") {
    // Also accept a wrapped { payload } shape from future versions, or a bare payload object.
    const wrapped = raw.payload && typeof raw.payload === "object" ? raw.payload : parsed;
    const payload = sanitizePayload(wrapped);
    if (payload) return payload;
    throw new Error("This file does not contain a valid experiment.");
  }
  const payload = sanitizePayload(parsed);
  if (!payload) throw new Error("This experiment file is damaged or uses unknown atoms.");
  return payload;
}

const AUTOSAVE_KEY = "atomia.sandbox.autosave.v1";
const SLOTS_KEY = "atomia.sandbox.slots.v1";
function read(key: string): string | null {
  if (typeof localStorage === "undefined") return null;
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string): boolean {
  if (typeof localStorage === "undefined") return false;
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}
export function loadAutosave(): ExperimentPayload | null {
  const raw = read(AUTOSAVE_KEY);
  if (!raw) return null;
  try { return sanitizePayload(JSON.parse(raw)); } catch { return null; }
}
export function saveAutosave(payload: ExperimentPayload): boolean {
  return write(AUTOSAVE_KEY, JSON.stringify(payload));
}
export function clearAutosave(): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.removeItem(AUTOSAVE_KEY); } catch { /* ignore */ }
}
export function loadSlots(): SandboxSlot[] {
  const raw = read(SLOTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const slots: SandboxSlot[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const slot = item as Partial<SandboxSlot>;
      if (typeof slot.id !== "string" || slot.id.length === 0) continue;
      const payload = sanitizePayload(slot.payload);
      if (!payload) continue;
      slots.push({
        id: slot.id,
        name: typeof slot.name === "string" && slot.name.trim() ? slot.name.trim().slice(0, 80) : payload.name,
        savedAt: clampNumber(slot.savedAt, 0, Number.MAX_SAFE_INTEGER, payload.savedAt),
        payload
      });
    }
    return slots.slice(0, 60);
  } catch { return []; }
}
export function saveSlots(slots: SandboxSlot[]): boolean {
  return write(SLOTS_KEY, JSON.stringify(slots.slice(0, 60)));
}
export function makeSlot(name: string, payload: ExperimentPayload): SandboxSlot {
  const trimmed = name.trim().slice(0, 80) || payload.name;
  return {
    id: `slot-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name: trimmed, savedAt: Date.now(), payload: { ...payload, name: trimmed }
  };
}
