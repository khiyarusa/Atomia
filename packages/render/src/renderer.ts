import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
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

function makeGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64; canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,0.95)");
    gradient.addColorStop(0.35, "rgba(125,211,252,0.55)");
    gradient.addColorStop(1, "rgba(125,211,252,0)");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createMoleculeRenderer(container: HTMLElement, options: RendererOptions = {}): MoleculeRenderer {
  const reducedMotion = Boolean(options.reducedMotion);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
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
  controls.dampingFactor = 0.075;
  controls.rotateSpeed = 0.85;
  controls.enablePan = false;
  controls.minDistance = 2.5;
  controls.maxDistance = 22;
  controls.autoRotate = Boolean(options.autoRotate) && !reducedMotion;
  controls.autoRotateSpeed = 0.6;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x1b2340, 1.1);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rim = new THREE.PointLight(0x7dd3fc, 18, 30, 2);
  rim.position.set(-4, 2, -4);
  scene.add(rim);
  const fill = new THREE.PointLight(0xf472b6, 8, 24, 2);
  fill.position.set(3, -3, 4);
  scene.add(fill);

  const root = new THREE.Group();
  scene.add(root);
  const labels = new THREE.Group();
  scene.add(labels);
  const orbitals = new THREE.Group();
  scene.add(orbitals);

  const adaptive = new AdaptiveQuality({ initial: "medium" });
  let currentTier: QualityTier = adaptive.getTier();
  let manualTier: QualityTier | null = null;
  let showOrbitals = true;
  let showParticles = true;
  let atomMesh: THREE.InstancedMesh | null = null;
  let bondMesh: THREE.InstancedMesh | null = null;
  let bondCapMesh: THREE.InstancedMesh | null = null;
  let orbitalMesh: THREE.InstancedMesh | null = null;
  let electronMesh: THREE.InstancedMesh | null = null;
  let selectionRing: THREE.Mesh | null = null;
  let particlePoints: THREE.Points | null = null;
  let atomGeometry: THREE.SphereGeometry | null = null;
  let bondGeometry: THREE.CylinderGeometry | null = null;
  let capGeometry: THREE.SphereGeometry | null = null;
  let orbitalGeometry: THREE.TorusGeometry | null = null;
  let electronGeometry: THREE.SphereGeometry | null = null;
  let currentVisual: MoleculeVisual = { atoms: [], bonds: [] };
  let selectedIndex: number | null = null;
  let disposed = false;
  let lastTime = performance.now();
  let elapsed = 0;

  const atomMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.22, metalness: 0.06, clearcoat: 1,
    clearcoatRoughness: 0.1, envMapIntensity: 1.05, sheen: 0.4, sheenRoughness: 0.5
  });
  const bondMaterial = new THREE.MeshPhysicalMaterial({
    color: BOND_COLOR, roughness: 0.32, metalness: 0.12, clearcoat: 0.35, envMapIntensity: 0.8
  });
  const orbitalMaterial = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const electronMaterial = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const glowTexture = makeGlowTexture();

  let bloomComposer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  let renderPass: RenderPass | null = null;
  function ensureComposer() {
    if (bloomComposer) return;
    const width = container.clientWidth || 1; const height = container.clientHeight || 1;
    bloomComposer = new EffectComposer(renderer);
    renderPass = new RenderPass(scene, camera);
    bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.32, 0.5, 0.82);
    bloomComposer.addPass(renderPass);
    bloomComposer.addPass(bloomPass);
    bloomComposer.setSize(width, height);
  }

  function applyQuality(tier: QualityTier) {
    currentTier = tier;
    const profile = qualityProfile(tier);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap));
    renderer.shadowMap.enabled = profile.shadows;
    key.castShadow = profile.shadows;
    if (profile.bloom) ensureComposer();
    rebuildGeometry(profile.atomDetail);
    rebuildParticles(profile.particleMax);
    resize();
    options.onQualityChange?.(tier);
  }

  function disposeMesh(mesh: THREE.Object3D | null) {
    if (!mesh) return;
    mesh.parent?.remove(mesh);
    const disposable = mesh as unknown as { dispose?: () => void };
    disposable.dispose?.();
  }

  function rebuildGeometry(detail: number) {
    disposeMesh(atomMesh); disposeMesh(bondMesh); disposeMesh(bondCapMesh);
    disposeMesh(orbitalMesh); disposeMesh(electronMesh); disposeMesh(selectionRing);
    atomMesh = bondMesh = bondCapMesh = null;
    orbitalMesh = electronMesh = null; selectionRing = null;
    atomGeometry?.dispose(); bondGeometry?.dispose(); capGeometry?.dispose();
    orbitalGeometry?.dispose(); electronGeometry?.dispose();
    atomGeometry = new THREE.SphereGeometry(1, detail, Math.max(8, Math.round(detail * 0.75)));
    bondGeometry = new THREE.CylinderGeometry(1, 1, 1, Math.max(8, Math.round(detail * 0.5)), 1);
    capGeometry = new THREE.SphereGeometry(1, Math.max(8, Math.round(detail * 0.5)), Math.max(6, Math.round(detail * 0.4)));
    orbitalGeometry = new THREE.TorusGeometry(1, 0.012, 4, Math.max(24, Math.round(detail * 2.2)));
    electronGeometry = new THREE.SphereGeometry(1, 8, 6);
    rebuildMeshes();
  }

  function rebuildParticles(max: number) {
    if (particlePoints) { scene.remove(particlePoints); particlePoints.geometry.dispose(); (particlePoints.material as THREE.PointsMaterial).dispose(); particlePoints = null; }
    if (!showParticles || max <= 0) return;
    const positions = new Float32Array(max * 3);
    let seed = 1337;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < max; i++) {
      const radius = 7 + rand() * 12;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.7;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      size: 0.14, map: glowTexture, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false, color: 0x9bd8ff
    });
    particlePoints = new THREE.Points(geometry, material);
    particlePoints.renderOrder = -1;
    scene.add(particlePoints);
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
    disposeMesh(atomMesh); disposeMesh(bondMesh); disposeMesh(bondCapMesh);
    disposeMesh(orbitalMesh); disposeMesh(electronMesh);
    atomMesh = bondMesh = bondCapMesh = orbitalMesh = electronMesh = null;
    disposeLabels();
    if (!atomGeometry || !bondGeometry || !capGeometry) return;
    const { atoms, bonds } = currentVisual;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const highlight = new THREE.Color("#ffffff");
    if (atoms.length > 0) {
      atomMesh = new THREE.InstancedMesh(atomGeometry, atomMaterial, atoms.length);
      atomMesh.castShadow = true; atomMesh.receiveShadow = true;
      atoms.forEach((atom, i) => {
        const selected = selectedIndex === i;
        const radius = atomRadius(atom) * (selected ? 1.14 : 1);
        dummy.position.set(atom.position[0], atom.position[1], atom.position[2]);
        dummy.scale.setScalar(radius);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        atomMesh!.setMatrixAt(i, dummy.matrix);
        color.set(atomColor(atom));
        if (selected) color.lerp(highlight, 0.45);
        atomMesh!.setColorAt(i, color);
        const sprite = makeLabelSprite(atom.label ?? atom.element, atomColor(atom));
        sprite.position.set(atom.position[0], atom.position[1] + radius + 0.28, atom.position[2]);
        labels.add(sprite);
      });
      atomMesh.instanceMatrix.needsUpdate = true;
      if (atomMesh.instanceColor) atomMesh.instanceColor.needsUpdate = true;
      root.add(atomMesh);

      if (showOrbitals) {
        orbitalMesh = new THREE.InstancedMesh(orbitalGeometry!, orbitalMaterial, atoms.length * 3);
        electronMesh = new THREE.InstancedMesh(electronGeometry!, electronMaterial, atoms.length * 3);
        orbitalMesh.renderOrder = 1; electronMesh.renderOrder = 2;
        root.add(orbitalMesh); root.add(electronMesh);
        animateOrbitals(0);
      }
    }
    const bondSegments: Array<{ position: THREE.Vector3; quaternion: THREE.Quaternion; length: number; start: THREE.Vector3; end: THREE.Vector3; unit: THREE.Vector3 }> = [];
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
        bondSegments.push({ position: midpoint, quaternion, length, start: start.clone().addScaledVector(perpendicular, offset), end: end.clone().addScaledVector(perpendicular, offset), unit });
      }
    }
    if (bondSegments.length > 0 && bondGeometry && capGeometry) {
      bondMesh = new THREE.InstancedMesh(bondGeometry, bondMaterial, bondSegments.length);
      bondMesh.castShadow = true;
      bondCapMesh = new THREE.InstancedMesh(capGeometry, bondMaterial, bondSegments.length * 2);
      bondCapMesh.castShadow = false;
      bondSegments.forEach((segment, i) => {
        dummy.position.copy(segment.position);
        dummy.quaternion.copy(segment.quaternion);
        dummy.scale.set(BOND_RADIUS, segment.length, BOND_RADIUS);
        dummy.updateMatrix();
        bondMesh!.setMatrixAt(i, dummy.matrix);
        const capR = BOND_RADIUS * 1.35;
        dummy.rotation.set(0, 0, 0); dummy.quaternion.identity();
        dummy.position.copy(segment.end).addScaledVector(segment.unit, -BOND_RADIUS);
        dummy.scale.setScalar(capR); dummy.updateMatrix();
        bondCapMesh!.setMatrixAt(i * 2, dummy.matrix);
        dummy.position.copy(segment.start).addScaledVector(segment.unit, BOND_RADIUS);
        dummy.updateMatrix();
        bondCapMesh!.setMatrixAt(i * 2 + 1, dummy.matrix);
      });
      bondMesh.instanceMatrix.needsUpdate = true;
      bondCapMesh.instanceMatrix.needsUpdate = true;
      root.add(bondMesh); root.add(bondCapMesh);
    }
    updateSelectionRing();
  }

  function animateOrbitals(time: number) {
    const orbitalTarget = orbitalMesh; const electronTarget = electronMesh;
    if (!orbitalTarget || !electronTarget || !orbitalGeometry || !electronGeometry) return;
    const atoms = currentVisual.atoms;
    if (atoms.length === 0) return;
    const dummy = new THREE.Object3D();
    const euler = new THREE.Euler();
    let orbitIndex = 0;
    atoms.forEach((atom, i) => {
      const radius = atomRadius(atom) * 1.85;
      const cx = atom.position[0]; const cy = atom.position[1]; const cz = atom.position[2];
      const baseTilt: Array<[number, number]> = [[0.3, 0], [1.2, 0.6], [2.1, 1.1]];
      for (let k = 0; k < 3; k++) {
        const tilt = baseTilt[k];
        euler.set(tilt[0], tilt[1] + (reducedMotion ? 0 : time * 0.15), 0);
        dummy.position.set(cx, cy, cz);
        dummy.quaternion.setFromEuler(euler);
        dummy.scale.setScalar(radius);
        dummy.updateMatrix();
        orbitalTarget.setMatrixAt(orbitIndex, dummy.matrix);
        const angle = (reducedMotion ? k * 2.1 : time * (0.9 + k * 0.25) + i * 0.7 + k * 2.1);
        const ex = Math.cos(angle) * radius; const ey = Math.sin(angle) * radius;
        const world = new THREE.Vector3(ex, ey, 0).applyEuler(euler);
        dummy.position.set(cx + world.x, cy + world.y, cz + world.z);
        dummy.quaternion.identity();
        dummy.scale.setScalar(0.055);
        dummy.updateMatrix();
        electronTarget.setMatrixAt(orbitIndex, dummy.matrix);
        orbitIndex++;
      }
    });
    orbitalTarget.instanceMatrix.needsUpdate = true;
    electronTarget.instanceMatrix.needsUpdate = true;
  }

  function updateSelectionRing() {
    if (selectionRing) { root.remove(selectionRing); selectionRing.geometry.dispose(); (selectionRing.material as THREE.Material).dispose(); selectionRing = null; }
    if (selectedIndex === null || !currentVisual.atoms[selectedIndex]) return;
    const atom = currentVisual.atoms[selectedIndex];
    const radius = atomRadius(atom) * 1.34;
    const geometry = new THREE.TorusGeometry(radius, 0.025, 6, 40);
    selectionRing = new THREE.Mesh(geometry, ringMaterial);
    selectionRing.position.set(atom.position[0], atom.position[1], atom.position[2]);
    selectionRing.renderOrder = 5;
    root.add(selectionRing);
  }

  let camAnim: { fromPos: THREE.Vector3; toPos: THREE.Vector3; fromTarget: THREE.Vector3; toTarget: THREE.Vector3; start: number; duration: number } | null = null;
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
    orbitals.position.copy(root.position);
    const distance = extent * 1.65 + 3.1;
    const toPos = new THREE.Vector3(center.x, center.y + distance * 0.28, center.z + distance);
    const toTarget = new THREE.Vector3(0, 0, 0);
    if (reducedMotion) {
      camera.position.copy(toPos);
      controls.target.copy(toTarget);
      controls.update();
      camAnim = null;
    } else {
      camAnim = { fromPos: camera.position.clone(), toPos, fromTarget: controls.target.clone(), toTarget, start: performance.now(), duration: 420 };
    }
  }

  function resize() {
    if (disposed) return;
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (bloomComposer) bloomComposer.setSize(width, height);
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
    elapsed += delta / 1000;
    if (manualTier === null) {
      const nextTier = adaptive.recordFrame(delta);
      if (nextTier !== currentTier) applyQuality(nextTier);
    }
    if (camAnim) {
      const t = Math.min(1, (now - camAnim.start) / camAnim.duration);
      const eased = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, eased);
      controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, eased);
      if (t >= 1) camAnim = null;
    }
    if (particlePoints && !reducedMotion) {
      particlePoints.rotation.y += Math.min(0.05, delta / 1000) * 0.015;
      particlePoints.rotation.x = Math.sin(elapsed * 0.08) * 0.05;
    }
    if (showOrbitals && orbitalMesh && electronMesh) animateOrbitals(elapsed);
    if (selectionRing) {
      const scale = reducedMotion ? 1 : 1 + Math.sin(elapsed * 3.2) * 0.045;
      selectionRing.scale.setScalar(scale);
      selectionRing.quaternion.copy(camera.quaternion);
    }
    controls.update();
    if (bloomComposer && bloomPass && qualityProfile(currentTier).bloom) bloomComposer.render();
    else renderer.render(scene, camera);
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
    setQuality(tier: QualityTier, manual = true) {
      manualTier = manual ? tier : null;
      adaptive.setTier(tier);
      applyQuality(tier);
    },
    getQuality() { return currentTier; },
    setOrbitals(enabled: boolean) {
      showOrbitals = enabled;
      rebuildMeshes();
    },
    setParticles(enabled: boolean) {
      showParticles = enabled;
      rebuildParticles(qualityProfile(currentTier).particleMax);
    },
    resize,
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      disposeLabels();
      disposeMesh(atomMesh); disposeMesh(bondMesh); disposeMesh(bondCapMesh);
      disposeMesh(orbitalMesh); disposeMesh(electronMesh); disposeMesh(selectionRing);
      if (particlePoints) { particlePoints.geometry.dispose(); (particlePoints.material as THREE.PointsMaterial).dispose(); scene.remove(particlePoints); }
      atomGeometry?.dispose(); bondGeometry?.dispose(); capGeometry?.dispose();
      orbitalGeometry?.dispose(); electronGeometry?.dispose();
      atomMaterial.dispose(); bondMaterial.dispose(); orbitalMaterial.dispose();
      electronMaterial.dispose(); ringMaterial.dispose(); glowTexture.dispose();
      bloomPass?.dispose(); renderPass?.dispose(); bloomComposer?.dispose();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
