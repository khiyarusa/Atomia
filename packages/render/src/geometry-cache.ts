// Stage 71 — shared geometry cache (plan §4.2) so atom/bond primitives are not
// re-created per atom or per scene. Keys embed all geometry parameters.
import * as THREE from "three";

const cache = new Map<string, THREE.BufferGeometry>();

function cached<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  const existing = cache.get(key);
  if (existing) return existing as T;
  const geo = make();
  cache.set(key, geo);
  return geo;
}

export function sphereGeometry(detail: number): THREE.SphereGeometry {
  const width = Math.max(8, Math.round(detail));
  const height = Math.max(6, Math.round(detail * 0.75));
  return cached(`sphere:${width}:${height}`, () => new THREE.SphereGeometry(1, width, height));
}
export function bondCylinderGeometry(detail: number): THREE.CylinderGeometry {
  const segments = Math.max(8, Math.round(detail * 0.5));
  return cached(`cyl:${segments}`, () => new THREE.CylinderGeometry(1, 1, 1, segments));
}
export function bondCapGeometry(detail: number): THREE.SphereGeometry {
  const width = Math.max(8, Math.round(detail * 0.5));
  const height = Math.max(6, Math.round(detail * 0.375));
  return cached(`cap:${width}:${height}`, () => new THREE.SphereGeometry(1, width, height));
}
export function torusGeometry(detail: number): THREE.TorusGeometry {
  const seg = Math.max(24, Math.round(detail * 2.2));
  return cached(`torus:${seg}`, () => new THREE.TorusGeometry(1, 0.012, 4, seg));
}
export function smallSphereGeometry(): THREE.SphereGeometry {
  return cached("sphere:8:6", () => new THREE.SphereGeometry(1, 8, 6));
}
export function cellGeometry(): THREE.SphereGeometry {
  return cached("sphere:6:4", () => new THREE.SphereGeometry(1, 6, 4));
}
export function geometryCacheSize(): number { return cache.size; }
export function disposeGeometryCache(): void {
  for (const geo of cache.values()) geo.dispose();
  cache.clear();
}
