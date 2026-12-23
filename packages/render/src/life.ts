// Stage 42 — subtle living-atom motion (pure math, shared with tests).
export interface AtomLife { dx: number; dy: number; dz: number; scale: number; }

/**
 * Gentle breathing/wobble per atom. Amplitude and speed grow with temperature
 * (0..1). Reduced motion always returns a neutral transform.
 */
export function atomLifeTransformInto(index: number, elapsedSeconds: number, temperature: number, reducedMotion: boolean, out: AtomLife): AtomLife {
  if (reducedMotion) { out.dx = 0; out.dy = 0; out.dz = 0; out.scale = 1; return out; }
  const warmth = Math.max(0, Math.min(1, temperature));
  const speed = 0.8 + warmth * 2.1;
  const wobble = 0.012 + warmth * 0.03;
  const breathe = 0.016 + warmth * 0.042;
  const phase = index * 1.7;
  out.dx = Math.sin(elapsedSeconds * speed + phase) * wobble;
  out.dy = Math.cos(elapsedSeconds * speed * 0.83 + phase * 1.3) * wobble * 0.9;
  out.dz = Math.sin(elapsedSeconds * speed * 0.61 + phase * 0.7) * wobble * 0.6;
  out.scale = 1 + Math.sin(elapsedSeconds * speed * 1.25 + phase) * breathe;
  return out;
}

export function atomLifeTransform(index: number, elapsedSeconds: number, temperature: number, reducedMotion: boolean): AtomLife {
  return atomLifeTransformInto(index, elapsedSeconds, temperature, reducedMotion, { dx: 0, dy: 0, dz: 0, scale: 1 });
}

/** Springy pop envelope after a molecule changes (1 → 0 over duration seconds). */
export function popEnvelope(ageSeconds: number, durationSeconds = 0.42): number {
  if (ageSeconds < 0 || ageSeconds >= durationSeconds) return 0;
  const progress = ageSeconds / durationSeconds;
  return Math.sin(progress * Math.PI) * Math.exp(-progress * 2.4);
}

/**
 * Springy bond stretch (1 = rest length). Oscillates damped after a snap-in pop
 * and keeps a gentle temperature-scaled breathing motion while idle.
 */
export function bondSpringScale(index: number, elapsedSeconds: number, temperature: number, reducedMotion: boolean): number {
  if (reducedMotion) return 1;
  const warmth = Math.max(0, Math.min(1, temperature));
  const phase = index * 2.13;
  return 1 + Math.sin(elapsedSeconds * (1.2 + warmth * 2.4) + phase) * (0.008 + warmth * 0.022);
}

/** Damped oscillation for a freshly formed bond (starts stretched, settles to 1). */
export function springSettle(ageSeconds: number): number {
  if (ageSeconds <= 0 || ageSeconds > 1.2) return 1;
  return 1 + Math.exp(-ageSeconds * 5.5) * Math.sin(ageSeconds * 26) * 0.14;
}
