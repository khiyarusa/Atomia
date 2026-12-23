import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { AdaptiveQuality, qualityProfile, type QualityTier } from "./quality";
import type { AtomVisual, MoleculeRenderer, MoleculeVisual, RendererOptions } from "./types";

const ELEMENT_COLOR: Record<string, string> = {
  H: "#ffffff", He: "#d9ffff", Li: "#cc80ff", Be: "#c2ff00", B: "#ffb5b5",
  C: "#909090", N: "#3050f8", O: "#ff0d0d", F: "#90e050", Ne: "#b3e3f5",
  Na: "#ab5cf2", Mg: "#8aff00", Al: "#bfa6a6", Si: "#f0c8a0", P: "#ff8000",
  S: "#ffff30", Cl: "#1ff01f", Ar: "#80d1e3", K: "#8f40d4", Ca: "#3dff00",
  Fe: "#e06633", Cu: "#c88033", Zn: "#7d80b0", Br: "#a62929", Ag: "#c0c0c0",
  I: "#940094", Au: "#ffd123", Hg: "#b8b8d0", Pb: "#575961", U: "#008fff"
};
const ELEMENT_RADIUS: Record<string, number> = {
  H: 0.26, He: 0.28, C: 0.4, N: 0.38, O: 0.38, F: 0.34, Na: 0.46, Mg: 0.44,
  P: 0.44, S: 0.44, Cl: 0.42, K: 0.5, Ca: 0.48, Fe: 0.44, Cu: 0.44, Zn: 0.44, Br: 0.44, I: 0.48
};
const DEFAULT_ATOM_COLOR = "#94a3b8";
const DEFAULT_ATOM_RADIUS = 0.42;
const BOND_COLOR = "#cbd5e1";
const BOND_RADIUS = 0.075;
function atomColor(atom: AtomVisual): string { return atom.color ?? ELEMENT_COLOR[atom.element] ?? DEFAULT_ATOM_COLOR; }
function atomRadius(atom: AtomVisual): number { return atom.radius ?? ELEMENT_RADIUS[atom.element] ?? DEFAULT_ATOM_RADIUS; }

function makeLabelSprite(text: string, color: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 128; canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 128, 64);
    ctx.font = "bold 40px Inter, system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = 8; ctx.strokeStyle = "rgba(8, 12, 24, 0.9)";
    ctx.strokeText(text, 64, 34);
    ctx.fillStyle = color; ctx.fillText(text, 64, 34);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.7, 0.35, 1);
  sprite.renderOrder = 10;
  return sprite;
}

export function createMoleculeRenderer(container: HTMLElement, options: RendererOptions = {}): MoleculeRenderer {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.setAttribute("aria-label", "3D molecule view");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  camera.position.set(0, 1.6, 7.5);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 2.5;
  controls.maxDistance = 22;
  controls.autoRotate = Boolean(options.autoRotate) && !options.reducedMotion;
  controls.autoRotateSpeed = 0.6;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x1b2340, 1.15);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rim = new THREE.PointLight(0x7dd3fc, 18, 30, 2);
  rim.position.set(-4, 2, -4);
  scene.add(rim);

  const root = new THREE.Group();
  scene.add(root);
  const labels = new THREE.Group();
  scene.add(labels);

  const adaptive = new AdaptiveQuality({ initial: "medium" });
  let currentTier: QualityTier = adaptive.getTier();
  let atomMesh: THREE.InstancedMesh | null = null;
  let bondMesh: THREE.InstancedMesh | null = null;
  let atomGeometry: THREE.SphereGeometry | null = null;
  let bondGeometry: THREE.CylinderGeometry | null = null;
  let currentVisual: MoleculeVisual = { atoms: [], bonds: [] };
  let selectedIndex: number | null = null;
  let disposed = false;
  let lastTime = performance.now();

  const atomMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.24, metalness: 0.05, clearcoat: 1,
    clearcoatRoughness: 0.12, envMapIntensity: 0.9
  });
  const bondMaterial = new THREE.MeshPhysicalMaterial({
    color: BOND_COLOR, roughness: 0.35, metalness: 0.1, clearcoat: 0.4
  });

  function applyQuality(tier: QualityTier) {
    currentTier = tier;
    const profile = qualityProfile(tier);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap));
    renderer.shadowMap.enabled = profile.shadows;
    key.castShadow = profile.shadows;
    rebuildGeometry(profile.atomDetail);
    resize();
    options.onQualityChange?.(tier);
  }

  function rebuildGeometry(detail: number) {
    if (atomMesh) root.remove(atomMesh);
    if (bondMesh) root.remove(bondMesh);
    atomMesh?.dispose(); bondMesh?.dispose();
    atomGeometry?.dispose(); bondGeometry?.dispose();
    atomGeometry = new THREE.SphereGeometry(1, detail, Math.max(8, Math.round(detail * 0.7)));
    bondGeometry = new THREE.CylinderGeometry(1, 1, 1, Math.max(8, Math.round(detail * 0.5)), 1);
    rebuildMeshes();
  }

  function disposeLabels() {
    while (labels.children.length > 0) {
      const child = labels.children.pop() as THREE.Sprite;
      const material = child.material as THREE.SpriteMaterial;
      material.map?.dispose();
      material.dispose();
    }
  }

  function rebuildMeshes() {
    if (atomMesh) { root.remove(atomMesh); atomMesh.dispose(); atomMesh = null; }
    if (bondMesh) { root.remove(bondMesh); bondMesh.dispose(); bondMesh = null; }
    disposeLabels();
    if (!atomGeometry || !bondGeometry) return;
    const { atoms, bonds } = currentVisual;
    if (atoms.length > 0) {
      atomMesh = new THREE.InstancedMesh(atomGeometry, atomMaterial, atoms.length);
      atomMesh.castShadow = true; atomMesh.receiveShadow = true;
      const dummy = new THREE.Object3D();
      const color = new THREE.Color();
      const highlight = new THREE.Color("#ffffff");
      atoms.forEach((atom, i) => {
        const selected = selectedIndex === i;
        const radius = atomRadius(atom) * (selected ? 1.14 : 1);
        dummy.position.set(atom.position[0], atom.position[1], atom.position[2]);
        dummy.scale.setScalar(radius);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        atomMesh!.setMatrixAt(i, dummy.matrix);
        color.set(atomColor(atom));
        if (selected) color.lerp(highlight, 0.5);
        atomMesh!.setColorAt(i, color);
        const sprite = makeLabelSprite(atom.label ?? atom.element, atomColor(atom));
        sprite.position.set(atom.position[0], atom.position[1] + radius + 0.28, atom.position[2]);
        labels.add(sprite);
      });
      atomMesh.instanceMatrix.needsUpdate = true;
      if (atomMesh.instanceColor) atomMesh.instanceColor.needsUpdate = true;
      root.add(atomMesh);
    }
    const bondSegments: Array<{ position: THREE.Vector3; quaternion: THREE.Quaternion; length: number }> = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (const bond of bonds) {
      const from = atoms[bond.a]; const to = atoms[bond.b];
      if (!from || !to) continue;
      const start = new THREE.Vector3(...from.position);
      const end = new THREE.Vector3(...to.position);
      const direction = end.clone().sub(start);
      const length = direction.length();
      if (length < 0.0001) continue;
      const unit = direction.clone().normalize();
      const quaternion = new THREE.Quaternion().setFromUnitVectors(up, unit);
      const order = bond.order ?? 1;
      const perpendicular = new THREE.Vector3().crossVectors(unit, up);
      if (perpendicular.lengthSq() < 0.0001) perpendicular.set(1, 0, 0);
      perpendicular.normalize();
      const spacing = 0.14;
      for (let k = 0; k < order; k++) {
        const offset = (k - (order - 1) / 2) * spacing;
        const midpoint = start.clone().add(end).multiplyScalar(0.5).addScaledVector(perpendicular, offset);
        bondSegments.push({ position: midpoint, quaternion, length });
      }
    }
    if (bondSegments.length > 0 && bondGeometry) {
      bondMesh = new THREE.InstancedMesh(bondGeometry, bondMaterial, bondSegments.length);
      bondMesh.castShadow = true;
      const dummy = new THREE.Object3D();
      bondSegments.forEach((segment, i) => {
        dummy.position.copy(segment.position);
        dummy.quaternion.copy(segment.quaternion);
        dummy.scale.set(BOND_RADIUS, segment.length, BOND_RADIUS);
        dummy.updateMatrix();
        bondMesh!.setMatrixAt(i, dummy.matrix);
      });
      bondMesh.instanceMatrix.needsUpdate = true;
      root.add(bondMesh);
    }
  }

  function frameMolecule() {
    const atoms = currentVisual.atoms;
    if (atoms.length === 0) return;
    const box = new THREE.Box3();
    for (const atom of atoms) {
      const r = atomRadius(atom);
      box.expandByPoint(new THREE.Vector3(atom.position[0] - r, atom.position[1] - r, atom.position[2] - r));
      box.expandByPoint(new THREE.Vector3(atom.position[0] + r, atom.position[1] + r, atom.position[2] + r));
    }
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const extent = Math.max(size.x, size.y, size.z, 1.2);
    root.position.sub(center);
    labels.position.copy(root.position);
    const distance = extent * 1.6 + 3.2;
    camera.position.set(center.x, center.y + distance * 0.28, center.z + distance);
    controls.target.set(0, 0, 0);
    controls.update();
  }

  function resize() {
    if (disposed) return;
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  let pointerStart: { x: number; y: number; index: number | null } | null = null;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function pickAtom(clientX: number, clientY: number): number | null {
    if (!atomMesh) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointer.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(atomMesh, false);
    if (hits.length === 0) return null;
    const id = hits[0].instanceId;
    return id === undefined ? null : id;
  }
  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    pointerStart = { x: event.clientX, y: event.clientY, index: pickAtom(event.clientX, event.clientY) };
  }
  function onPointerUp(event: PointerEvent) {
    if (!pointerStart) return;
    const start = pointerStart;
    pointerStart = null;
    const target = pickAtom(event.clientX, event.clientY);
    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    if (moved > 16 && start.index !== null && target !== null && target !== start.index) {
      options.onSnapBond?.(start.index, target);
      return;
    }
    if (target !== null) options.onAtomClick?.(target);
  }
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointerup", onPointerUp);

  let observer: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(() => resize());
    observer.observe(container);
  }
  window.addEventListener("resize", resize);
  applyQuality(currentTier);
  resize();

  renderer.setAnimationLoop(() => {
    if (disposed) return;
    const now = performance.now();
    const delta = now - lastTime;
    lastTime = now;
    const nextTier = adaptive.recordFrame(delta);
    if (nextTier !== currentTier) applyQuality(nextTier);
    controls.update();
    renderer.render(scene, camera);
  });

  return {
    setMolecule(visual: MoleculeVisual) {
      currentVisual = visual;
      rebuildMeshes();
      frameMolecule();
    },
    setSelected(index: number | null) {
      if (selectedIndex === index) return;
      selectedIndex = index;
      rebuildMeshes();
    },
    setQuality(tier: QualityTier) { adaptive.setTier(tier); applyQuality(tier); },
    getQuality() { return currentTier; },
    resize,
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      disposeLabels();
      atomMesh?.dispose(); bondMesh?.dispose();
      atomGeometry?.dispose(); bondGeometry?.dispose();
      atomMaterial.dispose(); bondMaterial.dispose();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
