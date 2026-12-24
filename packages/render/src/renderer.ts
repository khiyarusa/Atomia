import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createLabEnvironment, type LabTheme } from "./scene-env";
import { AdaptiveQuality, deviceTierHint, qualityProfile, type QualityTier } from "./quality";
import { createAtomMaterial, createBondMaterial } from "./materials-v7";
import { createPostPipeline, type PostPipeline } from "./post-v7";
import { cameraPreset } from "./camera-presets";
import { resolveLabelPlacements } from "./label-layout";
import { bondCapGeometry, bondCylinderGeometry, cellGeometry, smallSphereGeometry, sphereGeometry, torusGeometry } from "./geometry-cache";
import { atomLifeTransformInto, bondSpringScale, popEnvelope, springSettle, type AtomLife } from "./life";
import { nextRenderScale, shouldRenderFrame } from "./scaling";
import type { AtomVisual, MoleculeRenderer, MoleculeRepresentation, MoleculeVisual, RendererOptions } from "./types";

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

function makeContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    gradient.addColorStop(0, "rgba(0, 0, 0, 0.98)");
    gradient.addColorStop(0.55, "rgba(0, 0, 0, 0.82)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

interface LabelAtlas { texture: THREE.CanvasTexture; cols: number; rows: number; }
function makeLabelAtlas(labels: string[]): LabelAtlas {
  const cell = 64;
  const cols = Math.max(1, Math.min(8, labels.length));
  const rows = Math.max(1, Math.ceil(labels.length / cols));
  const canvas = document.createElement("canvas");
  canvas.width = cols * cell; canvas.height = rows * cell;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "bold 30px Inter, system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = 7; ctx.strokeStyle = "rgba(6, 10, 22, 0.95)";
    labels.forEach((label, index) => {
      const col = index % cols; const row = Math.floor(index / cols);
      const x = col * cell + cell / 2; const y = row * cell + cell / 2 + 1;
      ctx.strokeText(label, x, y);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, x, y);
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = true;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return { texture, cols, rows };
}

function labelText(atom: AtomVisual): string {
  const base = atom.label ?? atom.element;
  const charge = atom.charge ?? 0;
  if (charge === 0) return base;
  if (charge > 0) return `${base}${charge === 1 ? "+" : `${charge}+`}`;
  const magnitude = Math.abs(charge);
  return `${base}${magnitude === 1 ? "−" : `${magnitude}−`}`;
}

export function createMoleculeRenderer(container: HTMLElement, options: RendererOptions = {}): MoleculeRenderer {
  const reducedMotion = Boolean(options.reducedMotion);
  const deterministic = typeof window !== "undefined" && Boolean((window as unknown as { __ATOMIA_DETERMINISTIC__?: boolean }).__ATOMIA_DETERMINISTIC__);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  const scene = new THREE.Scene();
  const preset = cameraPreset("builder");
  const camera = new THREE.PerspectiveCamera(preset.fov, 1, 0.1, 200);
  camera.position.set(...preset.position);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.rotateSpeed = 0.85;
  controls.enablePan = true;
  controls.screenSpacePanning = true;
  controls.minDistance = preset.minDistance;
  controls.maxDistance = preset.maxDistance;
  const idleRotateAllowed = !reducedMotion && (options.autoRotate ?? true);
  controls.autoRotate = idleRotateAllowed;
  controls.autoRotateSpeed = 1.15;
  controls.addEventListener("start", () => { controls.autoRotate = false; });

  const initialTheme: LabTheme = typeof document !== "undefined" && (document.documentElement.dataset.labTheme === "day" || document.documentElement.dataset.theme === "light") ? "day" : "night";
  const qualityHint = options.quality ?? deviceTierHint();
  const env = createLabEnvironment(renderer, scene, initialTheme, qualityHint !== "low");
  let currentTheme: LabTheme = initialTheme;
  const key = env.key;
  const specLight = new THREE.DirectionalLight(0xffffff, 22);
  specLight.position.set(2, 3, 5);
  specLight.visible = false;
  scene.add(specLight);
  const defaultRimColor = env.rim.color.clone();
  const defaultFillColor = env.fill.color.clone();
  function applyAccent(color: string | null | undefined) {
    if (color) {
      try { env.rim.color.set(color); env.fill.color.set(color).offsetHSL(0.06, 0, 0.05); } catch { /* ignore invalid colour */ }
    } else {
      env.rim.color.copy(defaultRimColor);
      env.fill.color.copy(defaultFillColor);
    }
  }
  applyAccent(options.accentColor);

  const root = new THREE.Group();
  scene.add(root);
  const labels = new THREE.Group();
  scene.add(labels);
  const orbitals = new THREE.Group();
  scene.add(orbitals);

  const initialHint = qualityHint;
  const adaptive = new AdaptiveQuality({ initial: initialHint, dwellMs: 10_000 });
  let currentTier: QualityTier = adaptive.getTier();
  let manualTier: QualityTier | null = options.quality ?? null;
  let showOrbitals = options.showOrbitals ?? true;
  let showParticles = options.showParticles ?? true;
  let showCloud = options.showCloud ?? false;
  let representation: MoleculeRepresentation = options.representation ?? "ball-stick";
  function repScale(): number { return representation === "space-filling" ? 1.65 : representation === "stick" ? 0.5 : 1; }
  const showLabels = options.showLabels ?? true;
  let atomMesh: THREE.InstancedMesh | null = null;
  let ghostMesh: THREE.InstancedMesh | null = null;
  let chargeMesh: THREE.InstancedMesh | null = null;
  let rimMesh: THREE.InstancedMesh | null = null;
  let bondMesh: THREE.InstancedMesh | null = null;
  let bondCapMesh: THREE.InstancedMesh | null = null;
  let orbitalMesh: THREE.InstancedMesh | null = null;
  let electronMesh: THREE.InstancedMesh | null = null;
  let lonePairMesh: THREE.InstancedMesh | null = null;
  let protonMesh: THREE.InstancedMesh | null = null;
  let neutronMesh: THREE.InstancedMesh | null = null;
  const nucleusGroup = new THREE.Group();
  root.add(nucleusGroup);
  let selectionRing: THREE.Mesh | null = null;
  let ghostBond: THREE.Mesh | null = null;
  let ghostBondGeometry: THREE.CylinderGeometry | null = null;
  let ghostBondMaterial: THREE.MeshBasicMaterial | null = null;
  let bondSegmentsData: Array<{ position: THREE.Vector3; quaternion: THREE.Quaternion; length: number; start: THREE.Vector3; end: THREE.Vector3; unit: THREE.Vector3 }> = [];
  let hoveredIndex: number | null = null;
  let shakeStartedAt = -1000;
  const rootBasePosition = new THREE.Vector3();
  let particlePoints: THREE.Points | null = null;
  let cloudPoints: THREE.Points | null = null;
  let labelPoints: THREE.Points | null = null;
  let labelMaterial: THREE.ShaderMaterial | null = null;
  let contactShadow: THREE.Mesh | null = null;
  let atomGeometry: THREE.SphereGeometry | null = null;
  let bondGeometry: THREE.CylinderGeometry | null = null;
  let capGeometry: THREE.SphereGeometry | null = null;
  let orbitalGeometry: THREE.TorusGeometry | null = null;
  let electronGeometry: THREE.SphereGeometry | null = null;
  let lonePairGeometry: THREE.SphereGeometry | null = null;
  let currentVisual: MoleculeVisual = { atoms: [], bonds: [] };
  let selectedIndex: number | null = null;
  let disposed = false;
  let lastTime = performance.now();
  let elapsed = 0;
  let lifeEnabled = true;
  let temperature = 0.45;
  let popStartedAt = -1000;
  let renderScale = initialHint === "low" ? 0.65 : 1;
  let lastInteraction = performance.now();
  let lastRendered = 0;
  let sampleFrames = 0;
  let statsFrames = 0;
  let sampleTotalMs = 0;
  const lifeDummy = new THREE.Object3D();
  const lifeOut: AtomLife = { dx: 0, dy: 0, dz: 0, scale: 1 };
  const orbitDummy = new THREE.Object3D();
  const orbitOffset = new THREE.Vector3();
  const orbitSpherical = new THREE.Spherical();
  const orbitEuler = new THREE.Euler();
  const orbitWorld = new THREE.Vector3();
  const subjectVec = new THREE.Vector3();
  let burst: { points: THREE.Points; material: THREE.PointsMaterial; geometry: THREE.BufferGeometry; positions: Float32Array; velocities: Float32Array; life: number; maxLife: number } | null = null;

  function disposeBurst() {
    if (!burst) return;
    scene.remove(burst.points);
    burst.geometry.dispose();
    burst.material.dispose();
    burst = null;
  }
  function spawnBurst(origins: Array<[number, number, number]>) {
    if (reducedMotion || origins.length === 0) return;
    const perAtom = Math.min(10, Math.max(4, Math.round(6 + temperature * 4)));
    const count = Math.min(30, origins.length * perAtom);
    if (count === 0) return;
    disposeBurst();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    let seed = deterministic ? 17 : (Math.floor(performance.now()) % 2147483647 || 17);
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed & 0x7fffffff) / 2147483647; };
    for (let i = 0; i < count; i++) {
      const origin = origins[Math.floor(i / perAtom) % origins.length];
      positions[i * 3] = origin[0]; positions[i * 3 + 1] = origin[1]; positions[i * 3 + 2] = origin[2];
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const speed = 0.7 + rand() * 1.1;
      velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i * 3 + 1] = Math.cos(phi) * speed;
      velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      size: 0.12, map: glowTexture, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false, color: 0x93c5fd
    });
    const points = new THREE.Points(geometry, material);
    points.renderOrder = 6;
    points.frustumCulled = false;
    scene.add(points);
    burst = { points, material, geometry, positions, velocities, life: 0, maxLife: 0.62 };
  }
  function animateBurst(deltaSeconds: number) {
    if (!burst) return;
    burst.life += deltaSeconds;
    const dt = Math.min(0.05, Math.max(0, deltaSeconds));
    for (let i = 0; i < burst.positions.length / 3; i++) {
      burst.velocities[i * 3 + 1] -= 2.6 * dt;
      burst.positions[i * 3] += burst.velocities[i * 3] * dt;
      burst.positions[i * 3 + 1] += burst.velocities[i * 3 + 1] * dt;
      burst.positions[i * 3 + 2] += burst.velocities[i * 3 + 2] * dt;
    }
    (burst.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    const fade = Math.max(0, 1 - burst.life / burst.maxLife);
    burst.material.opacity = 0.85 * fade;
    if (burst.life >= burst.maxLife) disposeBurst();
  }
  function animateLife(time: number) {
    if (!atomMesh) return;
    const pop = popEnvelope((performance.now() - popStartedAt) / 1000);
    const settle = springSettle((performance.now() - popStartedAt) / 1000);
    const lifeActive = lifeEnabled && !reducedMotion && currentVisual.atoms.length > 0;
    const atoms = currentVisual.atoms;
    let slot = 0;
    atoms.forEach((atom, i) => {
      if (atom.ghost) return;
      const motion = atomLifeTransformInto(i, time, temperature, !lifeActive, lifeOut);
      const selected = selectedIndex === i;
      const hovered = hoveredIndex === i;
      const base = atomRadius(atom) * (selected ? 1.14 : hovered ? 1.09 : 1);
      const radius = base * motion.scale * (1 + pop * 0.09);
      lifeDummy.position.set(atom.position[0] + motion.dx, atom.position[1] + motion.dy, atom.position[2] + motion.dz);
      lifeDummy.rotation.set(0, 0, 0);
      lifeDummy.scale.setScalar(radius);
      lifeDummy.updateMatrix();
      atomMesh!.setMatrixAt(slot, lifeDummy.matrix);
      if (rimMesh && slot < rimMesh.count) {
        lifeDummy.scale.setScalar(radius * (hovered ? 1.085 : 1.055));
        lifeDummy.updateMatrix();
        rimMesh.setMatrixAt(slot, lifeDummy.matrix);
      }
      slot++;
    });
    atomMesh.instanceMatrix.needsUpdate = true;
    if (rimMesh) rimMesh.instanceMatrix.needsUpdate = true;
    if (ghostMesh) {
      const ghostTarget = ghostMesh;
      let gSlot = 0;
      atoms.forEach((atom, i) => {
        if (!atom.ghost) return;
        const motion = atomLifeTransformInto(i, time, temperature, !lifeActive, lifeOut);
        const radius = atomRadius(atom) * motion.scale;
        lifeDummy.position.set(atom.position[0] + motion.dx, atom.position[1] + motion.dy, atom.position[2] + motion.dz);
        lifeDummy.rotation.set(0, 0, 0); lifeDummy.scale.setScalar(radius); lifeDummy.updateMatrix();
        ghostTarget.setMatrixAt(gSlot++, lifeDummy.matrix);
      });
      ghostTarget.instanceMatrix.needsUpdate = true;
    }
    if (chargeMesh) {
      const chargeTarget = chargeMesh;
      let cSlot = 0;
      atoms.forEach((atom, i) => {
        if (!atom.charge) return;
        const motion = atomLifeTransformInto(i, time, temperature, !lifeActive, lifeOut);
        const radius = atomRadius(atom) * motion.scale * 1.24 * (1 + Math.sin(time * 2.4 + i) * 0.035);
        lifeDummy.position.set(atom.position[0] + motion.dx, atom.position[1] + motion.dy, atom.position[2] + motion.dz);
        lifeDummy.rotation.set(0, 0, 0); lifeDummy.scale.setScalar(radius); lifeDummy.updateMatrix();
        chargeTarget.setMatrixAt(cSlot++, lifeDummy.matrix);
      });
      chargeTarget.instanceMatrix.needsUpdate = true;
    }
    if (bondMesh && bondCapMesh && bondSegmentsData.length > 0) {
      const bondTarget = bondMesh;
      const capTarget = bondCapMesh;
      bondSegmentsData.forEach((segment, i) => {
        const spring = bondSpringScale(i, time, temperature, reducedMotion) * settle * (1 + pop * 0.06);
        const length = segment.length * spring;
        lifeDummy.position.copy(segment.position);
        lifeDummy.quaternion.copy(segment.quaternion);
        lifeDummy.scale.set(BOND_RADIUS, length, BOND_RADIUS);
        lifeDummy.updateMatrix();
        bondTarget.setMatrixAt(i, lifeDummy.matrix);
        const capR = BOND_RADIUS * 1.35;
        const half = length / 2 - BOND_RADIUS;
        lifeDummy.quaternion.identity();
        lifeDummy.scale.setScalar(capR);
        lifeDummy.position.copy(segment.position).addScaledVector(segment.unit, half);
        lifeDummy.updateMatrix(); capTarget.setMatrixAt(i * 2, lifeDummy.matrix);
        lifeDummy.position.copy(segment.position).addScaledVector(segment.unit, -half);
        lifeDummy.updateMatrix(); capTarget.setMatrixAt(i * 2 + 1, lifeDummy.matrix);
      });
      bondTarget.instanceMatrix.needsUpdate = true;
      capTarget.instanceMatrix.needsUpdate = true;
    }
    if (ghostBond && ghostBond.visible) {
      ghostBondMaterial!.opacity = 0.34 + Math.sin(time * 7) * 0.12;
    }
    bondMaterial.emissiveIntensity = pop * 1.9;
  }

  const atomMaterial = createAtomMaterial({ emissiveIntensity: 0.65, envMapIntensity: 2.4 });
  const ghostMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false
  });
  ghostMaterial.color.setRGB(1.9, 2.4, 2.9);
  const bondMaterial = createBondMaterial();
  bondMaterial.color.set(BOND_COLOR);
  const orbitalMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const electronMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const protonMaterial = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.28, metalness: 0.25, emissive: 0x7f1d1d, emissiveIntensity: 0.5 });
  const neutronMaterial = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.3, metalness: 0.2, emissive: 0x1e3a8a, emissiveIntensity: 0.45 });
  const rimMaterial = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc, transparent: true, opacity: 0.16, side: THREE.BackSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const lonePairMaterial = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.92 });
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const chargeHaloMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide
  });
  const glowTexture = makeGlowTexture();
  const contactTexture = makeContactShadowTexture();

  const pedestalGeo = new THREE.CircleGeometry(1, 36);
  const pedestalMat = new THREE.MeshBasicMaterial({ color: 0x050a1a, transparent: true, opacity: 0.9, depthWrite: false });
  const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
  pedestal.rotation.x = -Math.PI / 2;
  pedestal.renderOrder = -1;
  pedestal.visible = false;
  scene.add(pedestal);
  const shadowPlaneGeometry = new THREE.PlaneGeometry(1, 1);
  const shadowPlaneMaterial = new THREE.MeshBasicMaterial({ map: contactTexture, transparent: true, opacity: 1, depthWrite: false });
  contactShadow = new THREE.Mesh(shadowPlaneGeometry, shadowPlaneMaterial);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.renderOrder = -2;
  contactShadow.visible = false;
  scene.add(contactShadow);

  let postPipeline: PostPipeline | null = null;
  let postTier: QualityTier | null = null;
  function ensurePost(tier: QualityTier) {
    if (postTier === tier) return;
    postPipeline?.dispose();
    postPipeline = createPostPipeline(renderer, scene, camera, tier);
    postTier = tier;
    if (postPipeline) {
      postPipeline.setTheme(currentTheme);
      postPipeline.setSize(container.clientWidth || 1, container.clientHeight || 1);
    }
  }

  function applyQuality(tier: QualityTier) {
    currentTier = tier;
    renderScale = tier === "low" ? 0.65 : 1;
    lastRendered = 0;
    const profile = qualityProfile(tier);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap) * renderScale);
    renderer.shadowMap.enabled = true;
    env.setShadows(profile.shadows, profile.shadowMapSize);
    env.setPropDensity(profile.propDensity);
    ensurePost(tier);
    rebuildGeometry(profile.atomDetail);
    rebuildParticles(profile.particleMax);
    rebuildCloud();
    if (labelMaterial) labelMaterial.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    resize();
    options.onQualityChange?.(tier);
  }

  function disposeMesh(mesh: THREE.Object3D | null) {
    if (!mesh) return;
    mesh.parent?.remove(mesh);
    const disposable = mesh as unknown as { dispose?: () => void };
    disposable.dispose?.();
  }

  function disposeLabels() {
    disposeMesh(labelPoints);
    labelPoints = null;
    labelMaterial?.uniforms.map?.value?.dispose?.();
    labelMaterial?.dispose();
    labelMaterial = null;
    while (labels.children.length > 0) labels.remove(labels.children[0]);
  }

  function disposeCloud() {
    if (!cloudPoints) return;
    root.remove(cloudPoints);
    cloudPoints.geometry.dispose();
    const material = cloudPoints.material as THREE.PointsMaterial;
    material.dispose();
    cloudPoints = null;
  }

  function rebuildGeometry(detail: number) {
    disposeMesh(atomMesh); disposeMesh(ghostMesh); disposeMesh(chargeMesh); disposeMesh(rimMesh); disposeMesh(bondMesh); disposeMesh(bondCapMesh);
    disposeMesh(orbitalMesh); disposeMesh(electronMesh); disposeMesh(lonePairMesh); disposeMesh(selectionRing);
    disposeMesh(protonMesh); disposeMesh(neutronMesh);
    atomMesh = ghostMesh = chargeMesh = rimMesh = bondMesh = bondCapMesh = null;
    orbitalMesh = electronMesh = lonePairMesh = null; selectionRing = null; protonMesh = neutronMesh = null;
    atomGeometry = sphereGeometry(detail);
    bondGeometry = bondCylinderGeometry(detail);
    capGeometry = bondCapGeometry(detail);
    orbitalGeometry = torusGeometry(detail);
    electronGeometry = smallSphereGeometry();
    lonePairGeometry = cellGeometry();
    rebuildMeshes();
  }

  function rebuildParticles(max: number) {
    if (particlePoints) { scene.remove(particlePoints); particlePoints.geometry.dispose(); (particlePoints.material as THREE.PointsMaterial).dispose(); particlePoints = null; }
    if (!showParticles || max <= 0) return;
    const positions = new Float32Array(max * 3);
    const colors = new Float32Array(max * 3);
    const palette = [[0.49, 0.83, 0.99], [0.96, 0.45, 0.71], [0.98, 0.75, 0.14], [0.2, 0.83, 0.6], [0.65, 0.55, 0.98]];
    let seed = 1337;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < max; i++) {
      const radius = 7 + rand() * 12;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.7;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
      const c = palette[i % palette.length];
      colors[i * 3] = c[0]; colors[i * 3 + 1] = c[1]; colors[i * 3 + 2] = c[2];
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: 0.16, map: glowTexture, transparent: true, opacity: 0.62, vertexColors: true,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    particlePoints = new THREE.Points(geometry, material);
    particlePoints.renderOrder = -1;
    scene.add(particlePoints);
  }

  function rebuildCloud() {
    disposeCloud();
    if (!showCloud) return;
    const profile = qualityProfile(currentTier);
    const atoms = currentVisual.atoms;
    if (atoms.length === 0 || profile.cloudPerAtom <= 0) return;
    const perAtom = profile.cloudPerAtom;
    const total = Math.min(1800, atoms.length * perAtom);
    const positions = new Float32Array(total * 3);
    let seed = 7331;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < total; i++) {
      const atom = atoms[i % atoms.length];
      const base = atomRadius(atom);
      const shell = base * (1.25 + rand() * 0.85);
      const theta = rand() * Math.PI * 2;
      const cosPhi = 2 * rand() - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      positions[i * 3] = atom.position[0] + shell * sinPhi * Math.cos(theta);
      positions[i * 3 + 1] = atom.position[1] + shell * cosPhi;
      positions[i * 3 + 2] = atom.position[2] + shell * sinPhi * Math.sin(theta);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      size: 0.075, map: glowTexture, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, depthWrite: false, color: 0x7dd3fc, sizeAttenuation: true
    });
    cloudPoints = new THREE.Points(geometry, material);
    cloudPoints.renderOrder = -1;
    cloudPoints.frustumCulled = false;
    root.add(cloudPoints);
  }

  function buildLabelPoints() {
    disposeLabels();
    const atoms = currentVisual.atoms;
    if (atoms.length === 0) return;
    const labelsList = atoms.map(labelText);
    const colorsList = atoms.map((atom) => atomColor(atom));
    const atlas = makeLabelAtlas(labelsList);
    const positions = new Float32Array(atoms.length * 3);
    const colors = new Float32Array(atoms.length * 3);
    const cells = new Float32Array(atoms.length * 2);
    const tmp = new THREE.Color();
    // Project anchors to screen space and resolve label overlaps (plan §3.2/§4.5).
    const viewW = Math.max(1, container.clientWidth || 640);
    const viewH = Math.max(1, container.clientHeight || 480);
    camera.updateMatrixWorld();
    const projected = atoms.map((atom, index) => {
      const p = new THREE.Vector3(atom.position[0], atom.position[1] + atomRadius(atom) + 0.3, atom.position[2]).project(camera);
      return { id: String(index), x: (p.x * 0.5 + 0.5) * viewW, y: (-p.y * 0.5 + 0.5) * viewH, w: Math.max(26, labelsList[index].length * 18 + 10), h: 24 };
    });
    const placements = atoms.length > 1 ? resolveLabelPlacements(projected, { width: viewW, height: viewH, padding: 3 }) : projected.map((p) => ({ ...p, dx: 0, dy: 0 }));
    const distance = camera.position.distanceTo(controls.target);
    const worldPerPixel = (2 * distance * Math.tan((camera.fov * Math.PI) / 360)) / viewH;
    atoms.forEach((atom, index) => {
      const radius = atomRadius(atom) * (selectedIndex === index ? 1.14 : 1);
      const offset = placements[index]?.dy ?? 0;
      positions[index * 3] = atom.position[0];
      positions[index * 3 + 1] = atom.position[1] + radius + 0.3 - offset * worldPerPixel;
      positions[index * 3 + 2] = atom.position[2];
      tmp.set(colorsList[index]);
      colors[index * 3] = tmp.r; colors[index * 3 + 1] = tmp.g; colors[index * 3 + 2] = tmp.b;
      const col = index % atlas.cols; const row = Math.floor(index / atlas.cols);
      cells[index * 2] = col / atlas.cols;
      cells[index * 2 + 1] = 1 - (row + 1) / atlas.rows;
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aCell", new THREE.BufferAttribute(cells, 2));
    labelMaterial = new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false,
      uniforms: {
        map: { value: atlas.texture },
        grid: { value: new THREE.Vector2(atlas.cols, atlas.rows) },
        uPixelRatio: { value: renderer.getPixelRatio() }
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute vec2 aCell;
        varying vec3 vColor;
        varying vec2 vCell;
        uniform float uPixelRatio;
        void main() {
          vColor = aColor;
          vCell = aCell;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = clamp(220.0 / max(1.0, -mvPosition.z), 18.0, 64.0) * uPixelRatio;
        }
      `,
      fragmentShader: `
        uniform sampler2D map;
        uniform vec2 grid;
        varying vec3 vColor;
        varying vec2 vCell;
        void main() {
          vec2 uv = vCell + vec2(gl_PointCoord.x / grid.x, gl_PointCoord.y / grid.y);
          vec4 tex = texture2D(map, uv);
          if (tex.a < 0.12) discard;
          vec3 ink = mix(vec3(0.02, 0.04, 0.09), vColor, tex.r);
          gl_FragColor = vec4(ink, tex.a);
        }
      `
    });
    labelPoints = new THREE.Points(geometry, labelMaterial);
    labelPoints.renderOrder = 12;
    labelPoints.frustumCulled = false;
    labels.add(labelPoints);
  }

  function rebuildMeshes() {
    disposeMesh(atomMesh); disposeMesh(ghostMesh); disposeMesh(chargeMesh); disposeMesh(rimMesh); disposeMesh(bondMesh); disposeMesh(bondCapMesh);
    disposeMesh(orbitalMesh); disposeMesh(electronMesh); disposeMesh(lonePairMesh);
    atomMesh = ghostMesh = chargeMesh = rimMesh = bondMesh = bondCapMesh = orbitalMesh = electronMesh = lonePairMesh = null;
    bondSegmentsData = [];
    disposeLabels();
    if (!atomGeometry || !bondGeometry || !capGeometry) return;
    const profile = qualityProfile(currentTier);
    const { atoms, bonds } = currentVisual;
    const solidAtoms = atoms.map((atom, index) => ({ atom, index })).filter(({ atom }) => !atom.ghost);
    const ghostAtoms = atoms.map((atom, index) => ({ atom, index })).filter(({ atom }) => atom.ghost);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const highlight = new THREE.Color("#ffffff");
    if (solidAtoms.length > 0) {
      atomMesh = new THREE.InstancedMesh(atomGeometry, atomMaterial, atoms.length);
      atomMesh.castShadow = true; atomMesh.receiveShadow = true;
      if (profile.rim) {
        rimMesh = new THREE.InstancedMesh(atomGeometry, rimMaterial, solidAtoms.length);
        rimMesh.renderOrder = 3;
      }
      solidAtoms.forEach(({ atom }, slot) => {
        const i = atoms.indexOf(atom);
        const selected = selectedIndex === i;
        const radius = atomRadius(atom) * repScale() * (selected ? 1.14 : 1);
        dummy.position.set(atom.position[0], atom.position[1], atom.position[2]);
        dummy.scale.setScalar(radius);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        atomMesh!.setMatrixAt(slot, dummy.matrix);
        if (rimMesh) {
          dummy.scale.setScalar(radius * 1.055);
          dummy.updateMatrix();
          rimMesh.setMatrixAt(slot, dummy.matrix);
        }
        color.set(atomColor(atom));
        if (selected) color.lerp(highlight, 0.45);
        atomMesh!.setColorAt(slot, color);
      });
      // Hide unused instance slots when ghost atoms exist.
      for (let slot = solidAtoms.length; slot < atoms.length; slot++) {
        dummy.position.set(0, -999, 0); dummy.scale.setScalar(0.0001); dummy.updateMatrix();
        atomMesh.setMatrixAt(slot, dummy.matrix);
        atomMesh.setColorAt(slot, color.set("#000000"));
      }
      atomMesh.instanceMatrix.needsUpdate = true;
      if (atomMesh.instanceColor) atomMesh.instanceColor.needsUpdate = true;
      atomMesh.count = atoms.length;
      const studyAtoms = atoms.filter((atom) => typeof atom.atomicNumber === "number" && atom.atomicNumber > 0);
      if (studyAtoms.length > 0) {
        // Atom-study cutaway: translucent electron cloud so nucleus + shells read inside.
        atomMaterial.transparent = true; atomMaterial.opacity = 0.28; atomMaterial.depthWrite = false;
      } else {
        atomMaterial.transparent = false; atomMaterial.opacity = 1; atomMaterial.depthWrite = true;
      }
      if (studyAtoms.length > 0) {
        const protonPositions: Array<[number, number, number, number]> = [];
        const neutronPositions: Array<[number, number, number, number]> = [];
        const addCluster = (center: [number, number, number], count: number, radius: number, out: Array<[number, number, number, number]>) => {
          for (let i = 0; i < count; i++) {
            // deterministic golden-angle packing inside a small sphere (no two nucleons on the same spot)
            const golden = 2.399963229728653;
            const y = 1 - (i / Math.max(1, count - 1)) * 2;
            const r = Math.sqrt(Math.max(0, 1 - y * y));
            const theta = golden * i;
            const rr = radius * (0.55 + 0.25 * ((i * 7) % 5) / 5);
            out.push([center[0] + Math.cos(theta) * r * rr, center[1] + y * rr, center[2] + Math.sin(theta) * r * rr, radius * 0.34]);
          }
        };
        for (const atom of studyAtoms) {
          const nucleusR = Math.min(0.44, atomRadius(atom) * 0.55);
          addCluster(atom.position, Math.max(1, Math.round(atom.atomicNumber ?? 0)), nucleusR, protonPositions);
          addCluster(atom.position, Math.max(0, Math.round(atom.neutrons ?? 0)), nucleusR, neutronPositions);
        }
        if (protonPositions.length > 0) {
          protonMesh = new THREE.InstancedMesh(smallSphereGeometry(), protonMaterial, protonPositions.length);
          protonPositions.forEach(([x, y, z, s], i) => { dummy.position.set(x, y, z); dummy.quaternion.identity(); dummy.scale.setScalar(s); dummy.updateMatrix(); protonMesh!.setMatrixAt(i, dummy.matrix); });
          protonMesh.instanceMatrix.needsUpdate = true;
          nucleusGroup.add(protonMesh);
        }
        if (neutronPositions.length > 0) {
          neutronMesh = new THREE.InstancedMesh(smallSphereGeometry(), neutronMaterial, neutronPositions.length);
          neutronPositions.forEach(([x, y, z, s], i) => { dummy.position.set(x, y, z); dummy.quaternion.identity(); dummy.scale.setScalar(s); dummy.updateMatrix(); neutronMesh!.setMatrixAt(i, dummy.matrix); });
          neutronMesh.instanceMatrix.needsUpdate = true;
          nucleusGroup.add(neutronMesh);
        }
      }
      root.add(atomMesh);
      if (rimMesh) {
        rimMesh.instanceMatrix.needsUpdate = true;
        root.add(rimMesh);
      }
      if (showLabels) buildLabelPoints();

      const charged = atoms.filter((atom) => Boolean(atom.charge));
      if (charged.length > 0) {
        chargeMesh = new THREE.InstancedMesh(atomGeometry, chargeHaloMaterial, charged.length);
        charged.forEach((atom, slot) => {
          lifeDummy.position.set(atom.position[0], atom.position[1], atom.position[2]);
          lifeDummy.rotation.set(0, 0, 0);
          lifeDummy.scale.setScalar(atomRadius(atom) * repScale() * 1.24);
          lifeDummy.updateMatrix();
          chargeMesh!.setMatrixAt(slot, lifeDummy.matrix);
          chargeMesh!.setColorAt(slot, color.set((atom.charge ?? 0) > 0 ? "#22d3ee" : "#c084fc"));
        });
        chargeMesh.instanceMatrix.needsUpdate = true;
        if (chargeMesh.instanceColor) chargeMesh.instanceColor.needsUpdate = true;
        chargeMesh.renderOrder = 2;
        root.add(chargeMesh);
      }

      if (profile.lonePairs && lonePairGeometry && lonePairMaterial) {
        const pairDots: Array<{ position: [number, number, number]; scale: number }> = [];
        atoms.forEach((atom) => {
          const pairs = Math.max(0, Math.round(atom.lonePairs ?? 0));
          if (pairs === 0) return;
          const baseRadius = atomRadius(atom);
          for (let p = 0; p < pairs; p++) {
            const angle = -Math.PI / 2 + (p - (pairs - 1) / 2) * 0.62;
            const centerX = atom.position[0] + Math.cos(angle) * baseRadius * 1.28;
            const centerY = atom.position[1] + Math.sin(angle) * baseRadius * 1.28;
            const tangentX = -Math.sin(angle) * 0.075;
            const tangentY = Math.cos(angle) * 0.075;
            pairDots.push({ position: [centerX - tangentX, centerY - tangentY, atom.position[2] + 0.02], scale: baseRadius * 0.11 });
            pairDots.push({ position: [centerX + tangentX, centerY + tangentY, atom.position[2] + 0.02], scale: baseRadius * 0.11 });
          }
        });
        if (pairDots.length > 0) {
          lonePairMesh = new THREE.InstancedMesh(lonePairGeometry, lonePairMaterial, pairDots.length);
          pairDots.forEach((dot, i) => {
            dummy.position.set(dot.position[0], dot.position[1], dot.position[2]);
            dummy.quaternion.identity();
            dummy.scale.setScalar(Math.max(0.045, dot.scale));
            dummy.updateMatrix();
            lonePairMesh!.setMatrixAt(i, dummy.matrix);
          });
          lonePairMesh.instanceMatrix.needsUpdate = true;
          root.add(lonePairMesh);
        }
      }

      if (showOrbitals) {
        const shellPlans = atoms.map((atom) => atom.electronShells && atom.electronShells.length > 0
          ? atom.electronShells.map((count) => Math.max(1, Math.round(count)))
          : [2, 1, 1]);
        const ringCount = shellPlans.reduce((sum, plan) => sum + plan.length, 0);
        const electronCount = shellPlans.reduce((sum, plan) => sum + plan.reduce((s, n) => s + Math.min(8, n), 0), 0);
        orbitalMesh = new THREE.InstancedMesh(orbitalGeometry!, orbitalMaterial, Math.max(1, ringCount));
        electronMesh = new THREE.InstancedMesh(electronGeometry!, electronMaterial, Math.max(1, electronCount));
        orbitalMesh.renderOrder = 1; electronMesh.renderOrder = 2;
        root.add(orbitalMesh); root.add(electronMesh);
        animateOrbitals(0);
      }
    } else {
      atomMesh = new THREE.InstancedMesh(atomGeometry, atomMaterial, 1);
      dummy.position.set(0, -999, 0); dummy.scale.setScalar(0.0001); dummy.updateMatrix();
      atomMesh.setMatrixAt(0, dummy.matrix); atomMesh.instanceMatrix.needsUpdate = true; atomMesh.count = 0;
      root.add(atomMesh);
    }
    if (ghostAtoms.length > 0 && atomGeometry) {
      ghostMesh = new THREE.InstancedMesh(atomGeometry, ghostMaterial, ghostAtoms.length);
      ghostAtoms.forEach(({ atom }, slot) => {
        dummy.position.set(atom.position[0], atom.position[1], atom.position[2]);
        dummy.scale.setScalar(atomRadius(atom) * 1.02);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        ghostMesh!.setMatrixAt(slot, dummy.matrix);
        color.set("#ffffff");
        ghostMesh!.setColorAt(slot, color);
      });
      ghostMesh.instanceMatrix.needsUpdate = true;
      if (ghostMesh.instanceColor) ghostMesh.instanceColor.needsUpdate = true;
      ghostMesh.renderOrder = 2;
      root.add(ghostMesh);
    }
    const bondSegments: Array<{ position: THREE.Vector3; quaternion: THREE.Quaternion; length: number; start: THREE.Vector3; end: THREE.Vector3; unit: THREE.Vector3; color?: string }> = [];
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
      const order = bond.dative ? 1 : bond.aromatic ? Math.max(2, bond.order ?? 1) : (bond.order ?? 1);
      const perpendicular = new THREE.Vector3().crossVectors(unit, up);
      if (perpendicular.lengthSq() < 0.0001) perpendicular.set(1, 0, 0);
      perpendicular.normalize();
      const spacing = bond.aromatic ? 0.11 : 0.14;
      for (let k = 0; k < order; k++) {
        const offset = (k - (order - 1) / 2) * spacing;
        const midpoint = start.clone().add(end).multiplyScalar(0.5).addScaledVector(perpendicular, offset);
        bondSegments.push({
          position: midpoint, quaternion, length,
          start: start.clone().addScaledVector(perpendicular, offset), end: end.clone().addScaledVector(perpendicular, offset), unit,
          color: bond.dative ? "#fbbf24" : bond.aromatic ? "#a78bfa" : undefined
        });
      }
    }
    bondSegmentsData = bondSegments;
    if (bondSegments.length > 0 && bondGeometry && capGeometry) {
      bondMesh = new THREE.InstancedMesh(bondGeometry, bondMaterial, bondSegments.length);
      bondMesh.castShadow = true;
      bondCapMesh = new THREE.InstancedMesh(capGeometry, bondMaterial, bondSegments.length * 2);
      bondCapMesh.castShadow = false;
      bondSegments.forEach((segment, i) => {
        dummy.position.copy(segment.position);
        dummy.quaternion.copy(segment.quaternion);
        const bondRad = BOND_RADIUS * (representation === "stick" ? 1.45 : representation === "space-filling" ? 0.8 : 1);
        dummy.scale.set(bondRad, segment.length, bondRad);
        dummy.updateMatrix();
        bondMesh!.setMatrixAt(i, dummy.matrix);
        if (segment.color) bondMesh!.setColorAt(i, color.set(segment.color));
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
      if (bondMesh.instanceColor) bondMesh.instanceColor.needsUpdate = true;
      bondCapMesh.instanceMatrix.needsUpdate = true;
      root.add(bondMesh); root.add(bondCapMesh);
    }
    updateSelectionRing();
  }

  const ORBITAL_TILTS: Array<[number, number]> = [[0.3, 0], [1.2, 0.6], [2.1, 1.1]];
  function animateOrbitals(time: number) {
    const orbitalTarget = orbitalMesh; const electronTarget = electronMesh;
    if (!orbitalTarget || !electronTarget || !orbitalGeometry || !electronGeometry) return;
    const atoms = currentVisual.atoms;
    if (atoms.length === 0) return;
    const dummy = orbitDummy;
    const euler = orbitEuler;
    const color = new THREE.Color();
    let orbitIndex = 0;
    let electronIndex = 0;
    for (let i = 0; i < atoms.length; i++) {
      const atom = atoms[i];
      const plan = atom.electronShells && atom.electronShells.length > 0
        ? atom.electronShells.map((count) => Math.max(1, Math.round(count)))
        : [2, 1, 1];
      const cx = atom.position[0]; const cy = atom.position[1]; const cz = atom.position[2];
      for (let k = 0; k < plan.length; k++) {
        const valence = k === plan.length - 1;
        const radius = atom.electronShells && atom.electronShells.length > 0
          ? atomRadius(atom) * (1.15 + k * 0.36)
          : atomRadius(atom) * 1.85;
        const tilt = ORBITAL_TILTS[k % 3];
        euler.set(tilt[0], tilt[1] + (reducedMotion ? 0 : time * (0.15 + k * 0.04)), 0);
        if (orbitIndex < orbitalTarget.count) {
          dummy.position.set(cx, cy, cz);
          dummy.quaternion.setFromEuler(euler);
          dummy.scale.setScalar(radius);
          dummy.updateMatrix();
          orbitalTarget.setMatrixAt(orbitIndex, dummy.matrix);
          orbitalTarget.setColorAt(orbitIndex, color.set(valence ? "#fde047" : "#38bdf8"));
        }
        orbitIndex++;
        const dots = Math.min(8, plan[k]);
        for (let e = 0; e < dots; e++) {
          const basePhase = (e / dots) * Math.PI * 2 + i * 0.7 + k * 1.7;
          const angle = reducedMotion ? basePhase : basePhase + time * (0.9 + k * 0.22 - e * 0.01);
          orbitWorld.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0).applyEuler(euler);
          if (electronIndex < electronTarget.count) {
            dummy.position.set(cx + orbitWorld.x, cy + orbitWorld.y, cz + orbitWorld.z);
            dummy.quaternion.identity();
            dummy.scale.setScalar(valence ? 0.075 : 0.05);
            dummy.updateMatrix();
            electronTarget.setMatrixAt(electronIndex, dummy.matrix);
            electronTarget.setColorAt(electronIndex, color.set(valence ? "#fef08a" : "#bae6fd"));
          }
          electronIndex++;
        }
      }
    }
    orbitalTarget.instanceMatrix.needsUpdate = true;
    electronTarget.instanceMatrix.needsUpdate = true;
    if (orbitalTarget.instanceColor) orbitalTarget.instanceColor.needsUpdate = true;
    if (electronTarget.instanceColor) electronTarget.instanceColor.needsUpdate = true;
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
    const singleAtomScene = atoms.length > 0 && atoms.length <= 1;
    specLight.visible = singleAtomScene;
    if (contactShadow) contactShadow.visible = atoms.length > 0 && qualityProfile(currentTier).contactShadow;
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
    pedestal.visible = singleAtomScene && qualityProfile(currentTier).contactShadow;
    if (pedestal.visible) {
      pedestal.position.set(0, -extent * 0.5, 0);
      pedestal.scale.setScalar(Math.max(1.2, extent * 1.7));
    }
    rootBasePosition.set(-center.x, -center.y, -center.z);
    root.position.copy(rootBasePosition);
    labels.position.copy(root.position);
    orbitals.position.copy(root.position);
    env.layout(extent, new THREE.Vector3(0, 0, 0));
    if (contactShadow) {
      contactShadow.position.set(0, -extent * 0.58, 0);
      contactShadow.scale.setScalar(Math.max(0.45, extent * 0.85));
    }
    const distance = currentVisual.atoms.length === 1 ? extent * 0.4 + 0.45 : currentVisual.atoms.length <= 4 ? extent * 1.0 + 0.95 : extent * 1.02 + 1.1;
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
    postPipeline?.setSize(width, height);
    if (labelMaterial) labelMaterial.uniforms.uPixelRatio.value = renderer.getPixelRatio();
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
  function markInteraction() { lastInteraction = performance.now(); }
  function onWheel() { markInteraction(); }
  function onWindowKey() { markInteraction(); }
  function onVisibilityChange() {
    if (disposed || typeof document === "undefined") return;
    if (document.hidden) {
      renderer.setAnimationLoop(null);
    } else {
      lastTime = performance.now();
      lastInteraction = lastTime;
      lastRendered = 0;
      renderer.setAnimationLoop(renderFrame);
    }
  }
  function updateGhostBond(clientX: number, clientY: number, startIndex: number) {
    const startAtom = currentVisual.atoms[startIndex];
    if (!startAtom) return;
    if (!ghostBond) {
      ghostBondGeometry = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true);
      ghostBondMaterial = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false });
      ghostBond = new THREE.Mesh(ghostBondGeometry, ghostBondMaterial);
      ghostBond.renderOrder = 6;
      root.add(ghostBond);
    }
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointer.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const target = pickAtom(clientX, clientY);
    let end: THREE.Vector3;
    if (target !== null && target !== startIndex && currentVisual.atoms[target]) {
      const p = currentVisual.atoms[target].position;
      end = new THREE.Vector3(p[0], p[1], p[2]);
    } else {
      const start = new THREE.Vector3(...startAtom.position);
      const normal = camera.getWorldDirection(new THREE.Vector3());
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, start);
      const hit = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(plane, hit)) return;
      end = hit;
    }
    const startVec = new THREE.Vector3(...startAtom.position);
    const dir = end.clone().sub(startVec);
    const length = dir.length();
    if (length < 0.08) { ghostBond.visible = false; return; }
    ghostBond.visible = true;
    const unit = dir.clone().normalize();
    ghostBond.position.copy(startVec).addScaledVector(dir, 0.5);
    ghostBond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
    const girth = target !== null && target !== startIndex ? 0.095 : 0.06;
    ghostBond.scale.set(girth, length, girth);
  }
  function clearGhostBond() {
    if (ghostBond) ghostBond.visible = false;
  }
  function setHovered(next: number | null) {
    if (hoveredIndex === next) return;
    hoveredIndex = next;
    renderer.domElement.style.cursor = next === null ? "" : "pointer";
    options.onHoverAtom?.(next);
  }
  function onPointerDown(event: PointerEvent) {
    markInteraction();
    if (event.button !== 0) return;
    const index = pickAtom(event.clientX, event.clientY);
    pointerStart = { x: event.clientX, y: event.clientY, index };
  }
  function onPointerMove(event: PointerEvent) {
    const index = pickAtom(event.clientX, event.clientY);
    setHovered(index);
    if (pointerStart && pointerStart.index !== null) {
      const moved = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
      if (moved > 8) updateGhostBond(event.clientX, event.clientY, pointerStart.index);
    }
  }
  function onPointerLeave() {
    clearGhostBond();
    setHovered(null);
    pointerStart = null;
  }
  function onPointerUp(event: PointerEvent) {
    if (!pointerStart) return;
    const start = pointerStart;
    pointerStart = null;
    clearGhostBond();
    const target = pickAtom(event.clientX, event.clientY);
    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    if (moved > 16 && start.index !== null && target !== null && target !== start.index) {
      options.onSnapBond?.(start.index, target);
      return;
    }
    if (moved <= 16 && target !== null) options.onAtomClick?.(target);
  }
  function onContextLost(event: Event) {
    event.preventDefault();
    options.onContextLost?.();
  }
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerup", onPointerUp);
  renderer.domElement.addEventListener("pointerleave", onPointerLeave);
  renderer.domElement.addEventListener("wheel", onWheel, { passive: true });
  renderer.domElement.addEventListener("touchstart", markInteraction, { passive: true });
  window.addEventListener("keydown", onWindowKey);
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibilityChange);

  let observer: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(() => resize());
    observer.observe(container);
  }
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", resize);
  applyQuality(currentTier);
  resize();

  function renderFrame() {
    if (disposed) return;
    const now = performance.now();
    const rawDelta = now - lastTime;
    const delta = deterministic ? 1000 / 60 : rawDelta;
    lastTime = now;
    elapsed += delta / 1000;
    if (manualTier === null && !deterministic) {
      const nextTier = adaptive.recordFrame(delta);
      if (nextTier !== currentTier) applyQuality(nextTier);
    }
    // Stage 47 — dynamic resolution scaling from a rolling 45-frame sample (weak GPUs stay fluid).
    sampleFrames++; sampleTotalMs += delta;
    if (!deterministic && sampleFrames >= 45) {
      const avgMs = sampleTotalMs / sampleFrames;
      sampleFrames = 0; sampleTotalMs = 0;
      const profile = qualityProfile(currentTier);
      const nextScale = nextRenderScale(renderScale, avgMs, profile.frameBudgetMs);
      if (Math.abs(nextScale - renderScale) > 0.001) {
        renderScale = nextScale;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap) * renderScale);
        resize();
      }
    }
    // Stage 47 — idle frame throttling (at most ~25 fps after 1.8 s without input).
    if (!deterministic && !shouldRenderFrame(now, lastRendered, lastInteraction)) return;
    lastRendered = now;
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
    if (cloudPoints && !reducedMotion) {
      cloudPoints.rotation.y = Math.sin(elapsed * 0.12) * 0.08;
      const material = cloudPoints.material as THREE.PointsMaterial;
      material.opacity = 0.28 + Math.sin(elapsed * 1.3) * 0.06;
    }
    if (showOrbitals && orbitalMesh && electronMesh) animateOrbitals(elapsed);
    animateLife(elapsed);
    animateBurst(delta / 1000);
    if (selectionRing) {
      const scale = reducedMotion ? 1 : 1 + Math.sin(elapsed * 3.2) * 0.045;
      selectionRing.scale.setScalar(scale);
      selectionRing.quaternion.copy(camera.quaternion);
    }
    const shakeAge = now - shakeStartedAt;
    if (shakeAge >= 0 && shakeAge < 440) {
      const decay = 1 - shakeAge / 440;
      root.position.copy(rootBasePosition);
      root.position.x += Math.sin(shakeAge / 1000 * 58) * 0.055 * decay;
      root.position.y += Math.cos(shakeAge / 1000 * 47) * 0.018 * decay;
    } else if (shakeAge >= 440 && shakeAge < 500) {
      root.position.copy(rootBasePosition);
    }
    if (!reducedMotion && nucleusGroup.children.length > 0) nucleusGroup.rotation.y += Math.min(0.05, delta / 1000) * 0.6;
    controls.update(Math.min(0.1, delta / 1000));
    // Stage 75 — report projected subject bounding box (plan §3.6 subject coverage) without per-frame allocation.
    if (currentVisual.atoms.length > 0) {
      const cw = renderer.domElement.clientWidth || 1, ch = renderer.domElement.clientHeight || 1;
      const dist = camera.position.distanceTo(controls.target);
      const worldPerPixel = (2 * dist * Math.tan((camera.fov * Math.PI) / 360)) / ch;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let ai = 0; ai < currentVisual.atoms.length; ai++) {
        const atom = currentVisual.atoms[ai];
        subjectVec.set(atom.position[0], atom.position[1], atom.position[2]).project(camera);
        const sx = (subjectVec.x * 0.5 + 0.5) * cw;
        const sy = (-subjectVec.y * 0.5 + 0.5) * ch;
        const rpx = Math.max(2, atomRadius(atom) / Math.max(0.0001, worldPerPixel));
        if (sx - rpx < minX) minX = sx - rpx; if (sx + rpx > maxX) maxX = sx + rpx;
        if (sy - rpx < minY) minY = sy - rpx; if (sy + rpx > maxY) maxY = sy + rpx;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      const cx0 = Math.max(0, Math.min(cw, minX)), cx1 = Math.max(0, Math.min(cw, maxX));
      const cy0 = Math.max(0, Math.min(ch, minY)), cy1 = Math.max(0, Math.min(ch, maxY));
      const scaleX = rect.width / cw, scaleY = rect.height / ch;
      (window as unknown as { __ATOMIA_SUBJECT_BOX__?: { x: number; y: number; w: number; h: number } }).__ATOMIA_SUBJECT_BOX__ = {
        x: Math.round(rect.left + cx0 * scaleX), y: Math.round(rect.top + cy0 * scaleY),
        w: Math.round(Math.max(0, cx1 - cx0) * scaleX), h: Math.round(Math.max(0, cy1 - cy0) * scaleY)
      };
    } else {
      (window as unknown as { __ATOMIA_SUBJECT_BOX__?: unknown }).__ATOMIA_SUBJECT_BOX__ = null;
    }
    const nextTheme: LabTheme = typeof document !== "undefined" && (document.documentElement.dataset.labTheme === "day" || document.documentElement.dataset.theme === "light") ? "day" : "night";
    if (nextTheme !== currentTheme) { currentTheme = nextTheme; env.setTheme(currentTheme); postPipeline?.setTheme(currentTheme); }
    if (postPipeline) postPipeline.render();
    else renderer.render(scene, camera);
    if (++statsFrames >= 5) {
      statsFrames = 0;
      const el = renderer.domElement;
      el.dataset.drawCalls = String(renderer.info.render.calls);
      el.dataset.triangles = String(renderer.info.render.triangles);
      el.dataset.pixelRatio = String(renderer.getPixelRatio());
    }
  }
  renderer.setAnimationLoop(renderFrame);

  return {
    setMolecule(visual: MoleculeVisual) {
      const previous = currentVisual;
      const removedAtoms = previous.atoms.length > visual.atoms.length
        ? previous.atoms.slice(visual.atoms.length).map((atom) => atom.position)
        : previous.atoms.length > 0 && visual.atoms.length === previous.atoms.length && previous.bonds.length > visual.bonds.length
          ? previous.atoms.slice(0, Math.min(2, previous.atoms.length)).map((atom) => atom.position)
          : [];
      const changed = previous.atoms.length !== visual.atoms.length || previous.bonds.length !== visual.bonds.length;
      currentVisual = visual;
      rebuildMeshes();
      rebuildCloud();
      frameMolecule();
      if (removedAtoms.length > 0) spawnBurst(removedAtoms);
      if (changed) popStartedAt = performance.now();
    },
    setSelected(index: number | null) {
      if (selectedIndex === index) return;
      selectedIndex = index;
      rebuildMeshes();
      rebuildCloud();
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
    setCloud(enabled: boolean) {
      showCloud = enabled;
      rebuildCloud();
    },
    setRepresentation(mode: MoleculeRepresentation) {
      representation = mode === "space-filling" || mode === "stick" ? mode : "ball-stick";
      rebuildMeshes();
    },
    setLife(enabled: boolean) { lifeEnabled = enabled; rebuildMeshes(); },
    setTemperature(value: number) { temperature = Math.max(0, Math.min(1, value)); },
    setHover(index: number | null) { setHovered(index); },
    setAccent(color: string | null) { applyAccent(color); },
    orbit(deltaAzimuth: number, deltaPolar: number) {
      orbitOffset.copy(camera.position).sub(controls.target);
      orbitSpherical.setFromVector3(orbitOffset);
      orbitSpherical.theta += deltaAzimuth;
      orbitSpherical.phi = Math.max(0.18, Math.min(Math.PI - 0.18, orbitSpherical.phi + deltaPolar));
      orbitOffset.setFromSpherical(orbitSpherical);
      camera.position.copy(controls.target).add(orbitOffset);
      controls.autoRotate = false;
      controls.update();
      markInteraction();
    },
    zoom(factor: number) {
      orbitOffset.copy(camera.position).sub(controls.target);
      const distance = Math.max(controls.minDistance, Math.min(controls.maxDistance, orbitOffset.length() * factor));
      orbitOffset.setLength(distance);
      camera.position.copy(controls.target).add(orbitOffset);
      controls.autoRotate = false;
      controls.update();
      markInteraction();
    },
    shake() { shakeStartedAt = performance.now(); markInteraction(); },
    resetView() {
      markInteraction();
      frameMolecule();
      if (idleRotateAllowed) controls.autoRotate = true;
    },
    resize,
    getStats() {
      return { drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures };
    },
    captureImage() {
      if (postPipeline) postPipeline.render();
      else renderer.render(scene, camera);
      return renderer.domElement.toDataURL("image/png");
    },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("wheel", onWheel);
      renderer.domElement.removeEventListener("touchstart", markInteraction);
      window.removeEventListener("keydown", onWindowKey);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisibilityChange);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
      disposeLabels();
      disposeCloud();
      disposeBurst();
      disposeMesh(atomMesh); disposeMesh(ghostMesh); disposeMesh(chargeMesh); disposeMesh(rimMesh); disposeMesh(bondMesh); disposeMesh(bondCapMesh);
      disposeMesh(orbitalMesh); disposeMesh(electronMesh); disposeMesh(lonePairMesh); disposeMesh(selectionRing); disposeMesh(ghostBond);
      disposeMesh(protonMesh); disposeMesh(neutronMesh);
      ghostBondGeometry?.dispose(); ghostBondMaterial?.dispose();
      if (particlePoints) { particlePoints.geometry.dispose(); (particlePoints.material as THREE.PointsMaterial).dispose(); scene.remove(particlePoints); }
      scene.remove(specLight);
      scene.remove(pedestal); pedestalGeo.dispose(); pedestalMat.dispose();
      if (contactShadow) { scene.remove(contactShadow); shadowPlaneGeometry.dispose(); shadowPlaneMaterial.dispose(); }
      contactTexture.dispose();
      atomMaterial.dispose(); ghostMaterial.dispose(); bondMaterial.dispose(); chargeHaloMaterial.dispose(); orbitalMaterial.dispose();
      electronMaterial.dispose(); rimMaterial.dispose(); lonePairMaterial.dispose();
      protonMaterial.dispose(); neutronMaterial.dispose();
      ringMaterial.dispose(); glowTexture.dispose();
      postPipeline?.dispose();
      env.dispose();
      controls.dispose();
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch { /* ignore */ }
      renderer.domElement.remove();
    }
  };
}
