import type { MoleculeGraph } from "@atomia/chem";
import { bondOrderSum, graphComponents } from "@atomia/chem";
export type Vec3 = [number, number, number];
export interface LayoutResult { positions: Vec3[]; boundingRadius: number; }
const SHAPES: Vec3[][] = [
  [[1, 0, 0]], [[1, 0, 0], [-1, 0, 0]],
  [[1, 0, 0], [-0.5, 0.866, 0], [-0.5, -0.866, 0]],
  [[0.577, 0.577, 0.577], [0.577, -0.577, -0.577], [-0.577, 0.577, -0.577], [-0.577, -0.577, 0.577]],
  [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-0.5, 0, 0.866], [-0.5, 0, -0.866]],
  [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
];
function rotate(v: Vec3, axis: Vec3, angle: number): Vec3 {
  const [x, y, z] = v; const [ax, ay, az] = axis;
  const len = Math.hypot(ax, ay, az) || 1; const ux = ax / len, uy = ay / len, uz = az / len;
  const c = Math.cos(angle), s = Math.sin(angle); const dot = ux * x + uy * y + uz * z;
  const cross: Vec3 = [uy * z - uz * y, uz * x - ux * z, ux * y - uy * x];
  return [x*c+cross[0]*s+ux*dot*(1-c), y*c+cross[1]*s+uy*dot*(1-c), z*c+cross[2]*s+uz*dot*(1-c)];
}
function bondLength(order: number): number { if (order >= 3) return 1.15; if (order === 2) return 1.3; return 1.55; }
const VALENCE_ELECTRONS: Record<string, number> = { H: 1, He: 2, B: 3, C: 4, N: 5, O: 6, F: 7, Si: 4, P: 5, S: 6, Cl: 7, Ge: 4, As: 5, Se: 6, Br: 7, Sn: 4, Sb: 5, Te: 6, I: 7, Xe: 8 };
function domainsFor(graph: MoleculeGraph, index: number): number {
  const atom = graph.atoms[index];
  const neighbors = graph.bonds.filter((b) => b.a === index || b.b === index).length;
  const valence = VALENCE_ELECTRONS[atom.element] ?? 4;
  const freeElectrons = Math.max(0, valence - (atom.charge ?? 0) - bondOrderSum(graph, index));
  const domains = neighbors + Math.floor(freeElectrons / 2);
  if (domains <= 1) return 1;
  if (domains === 2) return 2;
  if (domains === 3) return 3;
  if (domains === 4) return 4;
  if (domains === 5) return 5;
  return 6;
}
export function layoutMolecule(graph: MoleculeGraph): LayoutResult {
  const n = graph.atoms.length;
  const positions: Vec3[] = Array.from({ length: n }, () => [0, 0, 0]);
  if (n === 0) return { positions, boundingRadius: 0 };
  const adjacency: Array<Array<{ to: number; order: number }>> = Array.from({ length: n }, () => []);
  graph.bonds.forEach((bond) => {
    adjacency[bond.a].push({ to: bond.b, order: bond.order });
    adjacency[bond.b].push({ to: bond.a, order: bond.order });
  });
  const components = graphComponents(graph);
  let componentOffset = 0;
  for (const component of components) {
    const root = component.reduce((best, idx) => adjacency[idx].length > adjacency[best].length ? idx : best, component[0]);
    const placed = new Set<number>([root]);
    const queue: number[] = [root];
    positions[root] = [componentOffset, 0, 0];
    let twist = 0;
    while (queue.length > 0) {
      const current = queue.shift()!;
      const domainCount = domainsFor(graph, current);
      const shape = SHAPES[Math.min(domainCount, 6) - 1];
      const unplaced = adjacency[current].filter((edge) => !placed.has(edge.to));
      if (unplaced.length === 0) continue;
      const parentEdge = adjacency[current].find((edge) => placed.has(edge.to) && edge.to !== current);
      let vectors = shape.slice(0, Math.min(shape.length, Math.max(domainCount, unplaced.length)));
      const atomEl = graph.atoms[current]?.element;
      const lonePairs = Math.max(0, domainCount - adjacency[current].length);
      if (!parentEdge && unplaced.length === 2 && domainCount === 4 && lonePairs >= 2) {
        // Bent 2-bond, 2-lone-pair centre (water): 104.5° H–O–H, not ideal tetrahedral 109.47°.
        const half = (104.5 / 2) * (Math.PI / 180);
        vectors = [[Math.cos(half), Math.sin(half), 0], [Math.cos(half), -Math.sin(half), 0]];
      } else if (!parentEdge && unplaced.length === 3 && domainCount === 4 && lonePairs === 1) {
        // Trigonal pyramidal (ammonia): ~107° H–N–H using three tetrahedral directions scaled.
        const half = (107 / 2) * (Math.PI / 180);
        vectors = [[1, 0, 0], [Math.cos(half * 2), Math.sin(half * 2), 0], [Math.cos(half * 2), -Math.sin(half * 2), 0]];
      } else if (atomEl === "C" && domainCount === 2) {
        vectors = shape.slice(0, 2);
      }
      if (parentEdge && vectors.length > 1) {
        const parentPos = positions[parentEdge.to]; const base = positions[current];
        const back: Vec3 = [parentPos[0] - base[0], parentPos[1] - base[1], parentPos[2] - base[2]];
        const backLen = Math.hypot(back[0], back[1], back[2]) || 1;
        const normalized: Vec3 = [back[0] / backLen, back[1] / backLen, back[2] / backLen];
        const first = vectors[0];
        const axis: Vec3 = [first[1]*normalized[2]-first[2]*normalized[1], first[2]*normalized[0]-first[0]*normalized[2], first[0]*normalized[1]-first[1]*normalized[0]];
        const dot = Math.max(-1, Math.min(1, first[0]*normalized[0]+first[1]*normalized[1]+first[2]*normalized[2]));
        const angle = Math.acos(dot);
        if (Math.hypot(axis[0], axis[1], axis[2]) > 0.0001 && angle > 0.0001) vectors = shape.map((v) => rotate(v, axis, angle)) as Vec3[];
      }
      twist += 0.37;
      unplaced.forEach((edge, index) => {
        if (placed.has(edge.to)) return;
        let dir = vectors[index % vectors.length];
        if (index >= vectors.length && domainCount > 4) dir = rotate(dir, [0, 1, 0], twist);
        const length = bondLength(edge.order); const base = positions[current];
        positions[edge.to] = [base[0] + dir[0]*length, base[1] + dir[1]*length, base[2] + dir[2]*length];
        placed.add(edge.to); queue.push(edge.to);
      });
    }
    componentOffset += 4.2;
  }
  // Larger cyclic molecules: deterministic spring-relaxation removes atom overlaps and spreads rings.
  // Bounded to <=60 atoms (small/medium hero molecules like caffeine); large graphs skip it to keep layout under budget.
  if (n > 6 && n <= 60 && graph.bonds.length >= n) {
    const target = graph.bonds.map((bond) => ({ a: bond.a, b: bond.b, len: bondLength(bond.order) }));
    for (let iter = 0; iter < 70; iter++) {
      const forces: Vec3[] = Array.from({ length: n }, () => [0, 0, 0]);
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const dx = positions[i][0] - positions[j][0];
          const dy = positions[i][1] - positions[j][1];
          const dz = positions[i][2] - positions[j][2];
          const d2 = dx * dx + dy * dy + dz * dz;
          const minD = 1.05;
          if (d2 < minD * minD) {
            const d = Math.sqrt(Math.max(0.0001, d2));
            const push = ((minD - d) / d) * 0.55;
            forces[i][0] += dx * push; forces[i][1] += dy * push; forces[i][2] += dz * push;
            forces[j][0] -= dx * push; forces[j][1] -= dy * push; forces[j][2] -= dz * push;
          } else if (d2 < 2.4 * 2.4) {
            // gentle non-bonded repulsion keeps branches readable
            const d = Math.sqrt(d2);
            const push = ((2.4 - d) / d) * 0.035;
            forces[i][0] += dx * push; forces[i][1] += dy * push; forces[i][2] += dz * push;
            forces[j][0] -= dx * push; forces[j][1] -= dy * push; forces[j][2] -= dz * push;
          }
        }
      }
      for (const bond of target) {
        const a = positions[bond.a], b = positions[bond.b];
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
        const d = Math.sqrt(Math.max(0.0001, dx * dx + dy * dy + dz * dz));
        const k = ((d - bond.len) / d) * 0.22;
        forces[bond.a][0] += dx * k; forces[bond.a][1] += dy * k; forces[bond.a][2] += dz * k;
        forces[bond.b][0] -= dx * k; forces[bond.b][1] -= dy * k; forces[bond.b][2] -= dz * k;
      }
      for (let i = 0; i < n; i++) {
        positions[i] = [
          positions[i][0] + Math.max(-0.25, Math.min(0.25, forces[i][0])),
          positions[i][1] + Math.max(-0.25, Math.min(0.25, forces[i][1])),
          positions[i][2] + Math.max(-0.25, Math.min(0.25, forces[i][2])) * 0.7
        ];
      }
    }
    // Re-center around origin.
    let cx = 0, cy = 0, cz = 0;
    for (const p of positions) { cx += p[0]; cy += p[1]; cz += p[2]; }
    cx /= n; cy /= n; cz /= n;
    for (let i = 0; i < n; i++) positions[i] = [positions[i][0] - cx, positions[i][1] - cy, positions[i][2] - cz];
  }
  let boundingRadius = 0;
  for (const p of positions) boundingRadius = Math.max(boundingRadius, Math.hypot(p[0], p[1], p[2]));
  return { positions, boundingRadius: Math.max(1, boundingRadius) };
}
