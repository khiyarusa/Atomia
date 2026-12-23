// Stage 51/55 — Real 3D molecule thumbnails rendered once with a single shared
// WebGL context. Cards show these rendered images (never flat 2D SVG), while a
// live turntable MoleculeScene handles interaction.
import * as THREE from "three";
import { makeEnvironmentTexture } from "./scene-env";
import type { MoleculeVisual } from "./types";

const ELEMENT_COLOR: Record<string, string> = {
  H: "#f8fafc", He: "#d9ffff", Li: "#cc80ff", Be: "#c2ff00", B: "#ffb5b5",
  C: "#5c6470", N: "#3050f8", O: "#ff3b30", F: "#90e050", Ne: "#b3e3f5",
  Na: "#ab5cf2", Mg: "#8aff00", Al: "#bfa6a6", Si: "#f0c8a0", P: "#ff8000",
  S: "#ffff30", Cl: "#1ff01f", Ar: "#80d1e3", K: "#8f40d4", Ca: "#3dff00",
  Fe: "#e06633", Cu: "#c88033", Zn: "#7d80b0", Br: "#a62929", Ag: "#c0c0c0",
  I: "#940094", Au: "#ffd123", Hg: "#b8b8d0", Pb: "#575961", U: "#008fff"
};
const ELEMENT_RADIUS: Record<string, number> = { H: 0.3, He: 0.32, C: 0.44, N: 0.42, O: 0.42, F: 0.38, Na: 0.5, Mg: 0.46, P: 0.46, S: 0.46, Cl: 0.44, K: 0.54, Ca: 0.5, Fe: 0.46, Cu: 0.46, Zn: 0.46, Br: 0.46, I: 0.5 };
const DEFAULT_COLOR = "#94a3b8";
const DEFAULT_RADIUS = 0.44;
const BOND_COLOR = 0xcbd5e1;
const BOND_RADIUS = 0.08;

function atomColor(atom: MoleculeVisual["atoms"][number]): string { return atom.color ?? ELEMENT_COLOR[atom.element] ?? DEFAULT_COLOR; }
function atomRadius(atom: MoleculeVisual["atoms"][number]): number { return atom.radius ?? ELEMENT_RADIUS[atom.element] ?? DEFAULT_RADIUS; }

function makeBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 288;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const base = ctx.createLinearGradient(0, 0, 0, 288);
    base.addColorStop(0, "#0c1734"); base.addColorStop(0.52, "#1a2a5c"); base.addColorStop(1, "#221246");
    ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 288);
    const blob = (x: number, y: number, r: number, color: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 288);
    };
    blob(90, 70, 190, "rgba(56,189,248,0.42)");
    blob(430, 80, 200, "rgba(168,85,247,0.38)");
    blob(260, 280, 210, "rgba(244,114,182,0.26)");
    const horizon = ctx.createLinearGradient(0, 190, 0, 288);
    horizon.addColorStop(0, "rgba(0,0,0,0)"); horizon.addColorStop(1, "rgba(3,7,18,0.62)");
    ctx.fillStyle = horizon; ctx.fillRect(0, 0, 512, 288);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export interface ThumbnailRequest { key: string; visual: MoleculeVisual; }

/** Render many molecule visuals to PNG data URLs using one temporary WebGL context. */
export function renderMoleculeDataUrls(requests: ThumbnailRequest[], width = 360, height = 200): Record<string, string> {
  const result: Record<string, string> = {};
  if (typeof document === "undefined" || requests.length === 0) return result;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  } catch { return result; }
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const backdrop = makeBackdropTexture();
  scene.background = backdrop;
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  const envSource = makeEnvironmentTexture();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromEquirectangular(envSource);
  const envTexture = envTarget.texture;
  scene.environment = envTexture;
  envSource.dispose(); pmrem.dispose();
  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1a1440, 1.1); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(4, 7, 6); scene.add(key);
  const rim = new THREE.PointLight(0x7dd3fc, 30, 40, 2); rim.position.set(-5, 3, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xf472b6, 14, 32, 2); fill.position.set(4, -2, 5); scene.add(fill);
  const benchGeo = new THREE.PlaneGeometry(50, 30);
  const benchMat = new THREE.MeshBasicMaterial({ color: 0x0a1430, transparent: true, opacity: 0.72 });
  const bench = new THREE.Mesh(benchGeo, benchMat); bench.rotation.x = -Math.PI / 2; bench.position.y = -1.6; scene.add(bench);
  const atomMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.16, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.35 });
  const bondMat = new THREE.MeshPhysicalMaterial({ color: BOND_COLOR, roughness: 0.3, metalness: 0.15, clearcoat: 0.4 });
  const sphereGeo = new THREE.SphereGeometry(1, 20, 14);
  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 12, 1);
  const root = new THREE.Group();
  scene.add(root);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0);

  for (const request of requests) {
    while (root.children.length > 0) root.remove(root.children[0]);
    const { atoms, bonds } = request.visual;
    if (atoms.length === 0) { result[request.key] = ""; continue; }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const atom of atoms) {
      const r = atomRadius(atom);
      minX = Math.min(minX, atom.position[0] - r); maxX = Math.max(maxX, atom.position[0] + r);
      minY = Math.min(minY, atom.position[1] - r); maxY = Math.max(maxY, atom.position[1] + r);
      minZ = Math.min(minZ, atom.position[2] - r); maxZ = Math.max(maxZ, atom.position[2] + r);
    }
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = (minZ + maxZ) / 2;
    const extent = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 1.2);
    const atomMesh = new THREE.InstancedMesh(sphereGeo, atomMat, atoms.length);
    atoms.forEach((atom, i) => {
      const radius = atomRadius(atom) * 0.95;
      dummy.position.set(atom.position[0] - cx, atom.position[1] - cy, atom.position[2] - cz);
      dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(radius); dummy.updateMatrix();
      atomMesh.setMatrixAt(i, dummy.matrix);
      atomMesh.setColorAt(i, color.set(atomColor(atom)));
    });
    atomMesh.instanceMatrix.needsUpdate = true;
    if (atomMesh.instanceColor) atomMesh.instanceColor.needsUpdate = true;
    root.add(atomMesh);
    const segments: Array<{ pos: THREE.Vector3; quat: THREE.Quaternion; length: number }> = [];
    for (const bond of bonds) {
      const from = atoms[bond.a], to = atoms[bond.b];
      if (!from || !to) continue;
      const start = new THREE.Vector3(from.position[0] - cx, from.position[1] - cy, from.position[2] - cz);
      const end = new THREE.Vector3(to.position[0] - cx, to.position[1] - cy, to.position[2] - cz);
      const dir = end.clone().sub(start); const length = dir.length();
      if (length < 0.001) continue;
      const unit = dir.clone().normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, unit);
      const perpendicular = new THREE.Vector3().crossVectors(unit, up);
      if (perpendicular.lengthSq() < 0.0001) perpendicular.set(1, 0, 0);
      perpendicular.normalize();
      const order = bond.aromatic ? Math.max(2, bond.order ?? 1) : (bond.order ?? 1);
      const spacing = bond.aromatic ? 0.11 : 0.14;
      for (let k = 0; k < order; k++) {
        const offset = (k - (order - 1) / 2) * spacing;
        segments.push({ pos: start.clone().add(end).multiplyScalar(0.5).addScaledVector(perpendicular, offset), quat, length });
      }
    }
    if (segments.length > 0) {
      const bondMesh = new THREE.InstancedMesh(cylGeo, bondMat, segments.length);
      segments.forEach((segment, i) => {
        dummy.position.copy(segment.pos); dummy.quaternion.copy(segment.quat);
        dummy.scale.set(BOND_RADIUS, segment.length, BOND_RADIUS); dummy.updateMatrix();
        bondMesh.setMatrixAt(i, dummy.matrix);
      });
      bondMesh.instanceMatrix.needsUpdate = true;
      root.add(bondMesh);
    }
    const distance = extent * 1.5 + 2.6;
    const angle = 0.42;
    camera.position.set(Math.sin(angle) * distance * 0.55, distance * 0.22, Math.cos(angle) * distance);
    camera.lookAt(0, 0, 0);
    bench.position.y = -extent * 0.72;
    renderer.render(scene, camera);
    result[request.key] = renderer.domElement.toDataURL("image/png");
  }
  sphereGeo.dispose(); cylGeo.dispose(); atomMat.dispose(); bondMat.dispose();
  benchGeo.dispose(); benchMat.dispose(); backdrop.dispose(); envTexture.dispose(); envTarget.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  return result;
}
