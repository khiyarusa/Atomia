// Stage 53 — Shared WebGL lab scenes for Reactions, States and Sandbox.
// All three share the Stage 51 lighting/backdrop environment, adaptive quality,
// pooled particles (zero per-frame allocation in the render loop) and an
// honest fallback path handled by the React wrappers.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createLabEnvironment, type LabEnvironment, type LabTheme } from "./scene-env";
import { AdaptiveQuality, deviceTierHint, particleCapForTier, qualityProfile, type QualityTier } from "./quality";
import { nextRenderScale } from "./scaling";
import { createAtomMaterial } from "./materials-v7";
import { cameraPreset } from "./camera-presets";
import { ambientDustForTier, stateSpacingFactor } from "./living-v7";

export interface LabRendererOptions {
  reducedMotion?: boolean;
  quality?: QualityTier;
  onQualityChange?: (tier: string) => void;
  onContextLost?: () => void;
  autoRotate?: boolean;
  /** Sandbox only: pooled atom trails (off by default on weak tier). */
  trails?: boolean;
}

export interface LabStats { drawCalls: number; triangles: number; geometries: number; textures: number; }

let fxSeed = 0x9e3779b9;
function resetFxRandom(seed = 20241223) { fxSeed = seed >>> 0; }
function fxRand(): number { fxSeed = (Math.imul(fxSeed, 1664525) + 1013904223) >>> 0; return fxSeed / 4294967296; }
const DETERMINISTIC = typeof window !== "undefined" && Boolean((window as unknown as { __ATOMIA_DETERMINISTIC__?: boolean }).__ATOMIA_DETERMINISTIC__);

const ELEMENT_COLORS: Record<string, string> = {
  H: "#f8fafc", He: "#d9ffff", Li: "#cc80ff", Be: "#c2ff00", B: "#ffb5b5", C: "#5c6470",
  N: "#3050f8", O: "#ff3b30", F: "#90e050", Ne: "#b3e3f5", Na: "#ab5cf2", Mg: "#8aff00",
  Al: "#bfa6a6", Si: "#f0c8a0", P: "#ff8000", S: "#ffff30", Cl: "#1ff01f", Ar: "#80d1e3",
  K: "#8f40d4", Ca: "#3dff00", Fe: "#e06633", Cu: "#c88033", Zn: "#7d80b0", Br: "#a62929",
  Ag: "#c0c0c0", I: "#940094", Au: "#ffd123", Hg: "#b8b8d0", Pb: "#575961", U: "#008fff"
};

const glowTextureCache: { night?: THREE.CanvasTexture } = {};
function getGlowTexture(): THREE.CanvasTexture {
  if (glowTextureCache.night) return glowTextureCache.night;
  const canvas = document.createElement("canvas");
  canvas.width = 64; canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  glowTextureCache.night = tex;
  return tex;
}

let labShadowTexture: THREE.CanvasTexture | null = null;
function getLabShadowTexture(): THREE.CanvasTexture {
  if (labShadowTexture) return labShadowTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.95)"); g.addColorStop(0.5, "rgba(0,0,0,0.62)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  labShadowTexture = tex;
  return tex;
}
function addLabContactShadow(parent: THREE.Object3D, x: number, y: number, z: number, scale: number): THREE.Mesh {
  const geo = new THREE.CircleGeometry(1, 28);
  const mat = new THREE.MeshBasicMaterial({ map: getLabShadowTexture(), transparent: true, opacity: 0.92, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(scale);
  mesh.renderOrder = 1;
  parent.add(mesh);
  return mesh;
}

const PARTICLE_VERTEX = `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  varying float vAlpha;
  varying vec3 vColor;
  uniform float uPixelRatio;
  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(1.0, -mv.z));
  }
`;
const PARTICLE_FRAGMENT = `
  uniform sampler2D map;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec4 tex = texture2D(map, gl_PointCoord);
    if (tex.a * vAlpha < 0.02) discard;
    gl_FragColor = vec4(vColor * tex.rgb, tex.a * vAlpha);
  }
`;

/** Pooled GPU particle system: fixed buffers, ring-buffer spawn, in-place updates (no per-frame allocation). */
export class ParticlePool {
  readonly points: THREE.Points;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.ShaderMaterial;
  private readonly positions: Float32Array;
  private readonly velocities: Float32Array;
  private readonly ages: Float32Array;
  private readonly lives: Float32Array;
  private readonly sizes: Float32Array;
  private readonly colors: Float32Array;
  private readonly alphas: Float32Array;
  private cursor = 0;
  private readonly max: number;
  gravity = 0;
  drag = 0;

  constructor(max: number, additive = true) {
    this.max = max;
    this.positions = new Float32Array(max * 3);
    this.velocities = new Float32Array(max * 3);
    this.ages = new Float32Array(max);
    this.lives = new Float32Array(max);
    this.sizes = new Float32Array(max);
    this.colors = new Float32Array(max * 3);
    this.alphas = new Float32Array(max);
    for (let i = 0; i < max; i++) { this.positions[i * 3 + 1] = -999; this.sizes[i] = 0; }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute("aSize", new THREE.BufferAttribute(this.sizes, 1));
    this.geometry.setAttribute("aAlpha", new THREE.BufferAttribute(this.alphas, 1));
    this.geometry.setAttribute("aColor", new THREE.BufferAttribute(this.colors, 3));
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    this.material = new THREE.ShaderMaterial({
      uniforms: { map: { value: getGlowTexture() }, uPixelRatio: { value: 1 } },
      vertexShader: PARTICLE_VERTEX, fragmentShader: PARTICLE_FRAGMENT,
      transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 8;
  }
  setPixelRatio(ratio: number) { this.material.uniforms.uPixelRatio.value = ratio; }
  spawn(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number, r: number, g: number, b: number) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.max;
    this.positions[i * 3] = x; this.positions[i * 3 + 1] = y; this.positions[i * 3 + 2] = z;
    this.velocities[i * 3] = vx; this.velocities[i * 3 + 1] = vy; this.velocities[i * 3 + 2] = vz;
    this.ages[i] = 0; this.lives[i] = life; this.sizes[i] = size;
    this.colors[i * 3] = r; this.colors[i * 3 + 1] = g; this.colors[i * 3 + 2] = b;
    this.alphas[i] = 1;
  }
  update(dt: number) {
    const step = Math.min(0.05, Math.max(0, dt));
    for (let i = 0; i < this.max; i++) {
      if (this.lives[i] <= 0) { this.alphas[i] = 0; continue; }
      this.ages[i] += step;
      if (this.ages[i] >= this.lives[i]) {
        this.lives[i] = 0; this.alphas[i] = 0; this.sizes[i] = 0; this.positions[i * 3 + 1] = -999;
        continue;
      }
      this.velocities[i * 3 + 1] -= this.gravity * step;
      if (this.drag > 0) {
        const damp = Math.max(0, 1 - this.drag * step);
        this.velocities[i * 3] *= damp; this.velocities[i * 3 + 1] *= damp; this.velocities[i * 3 + 2] *= damp;
      }
      this.positions[i * 3] += this.velocities[i * 3] * step;
      this.positions[i * 3 + 1] += this.velocities[i * 3 + 1] * step;
      this.positions[i * 3 + 2] += this.velocities[i * 3 + 2] * step;
      const t = this.ages[i] / this.lives[i];
      this.alphas[i] = t < 0.15 ? t / 0.15 : (1 - t) * (1 - t);
    }
    (this.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.getAttribute("aSize") as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.getAttribute("aAlpha") as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.getAttribute("aColor") as THREE.BufferAttribute).needsUpdate = true;
  }
  clear() {
    for (let i = 0; i < this.max; i++) { this.lives[i] = 0; this.ages[i] = 0; this.alphas[i] = 0; this.sizes[i] = 0; this.positions[i * 3 + 1] = -999; }
    (this.geometry.getAttribute("aSize") as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.getAttribute("aAlpha") as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
  }
  dispose() { this.geometry.dispose(); this.material.dispose(); }
}

interface StageCore {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  env: LabEnvironment;
  reducedMotion: boolean;
  getTier(): QualityTier;
  setTier(tier: QualityTier, manual?: boolean): void;
  tickQuality(deltaMs: number): void;
  applyPixelRatio(): void;
  resize(): void;
  onQuality(fn: (profile: ReturnType<typeof qualityProfile>) => void): void;
  start(loop: (deltaSeconds: number, elapsedSeconds: number) => void): void;
  stop(): void;
  dispose(): void;
  markInteraction(): void;
}

function createStageCore(container: HTMLElement, options: LabRendererOptions, cameraPosition: [number, number, number], target: [number, number, number]): StageCore {
  const reducedMotion = Boolean(options.reducedMotion);
  if (typeof window !== "undefined") (window as unknown as { __ATOMIA_SUBJECT_BOX__?: unknown }).__ATOMIA_SUBJECT_BOX__ = null;
  resetFxRandom();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  camera.position.set(...cameraPosition);
  const presetFor = cameraPosition[1] > 2.1 && cameraPosition[2] > 7 ? "sandbox" : cameraPosition[2] > 7.4 ? "states" : cameraPosition[2] > 7.9 ? "reactions" : "builder";
  const preset = cameraPreset(presetFor);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = false;
  controls.minDistance = Math.min(3.2, preset.minDistance);
  controls.maxDistance = preset.maxDistance;
  controls.target.set(...target);
  controls.autoRotate = !reducedMotion && (options.autoRotate ?? true);
  controls.autoRotateSpeed = 0.75;
  controls.addEventListener("start", () => { controls.autoRotate = false; markInteraction(); });
  const theme: LabTheme = typeof document !== "undefined" && (document.documentElement.dataset.labTheme === "day" || document.documentElement.dataset.theme === "light") ? "day" : "night";
  const hintTier = options.quality ?? deviceTierHint();
  const env = createLabEnvironment(renderer, scene, theme, hintTier !== "low");
  let currentTheme: LabTheme = theme;

  // Stage 73 — ambient dust motes (plan §3.4): pooled Points, tier-budgeted, quiet under reduced motion.
  const MAX_DUST = 220;
  const dustPositions = new Float32Array(MAX_DUST * 3);
  const dustColors = new Float32Array(MAX_DUST * 3);
  const dustPalette = [[0.49, 0.83, 0.99], [0.96, 0.45, 0.71], [0.98, 0.75, 0.14], [0.2, 0.83, 0.6], [0.65, 0.55, 0.98]];
  {
    let seed = 4242;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < MAX_DUST; i++) {
      const radius = 2.5 + rand() * 8.5;
      const angle = rand() * Math.PI * 2;
      dustPositions[i * 3] = Math.cos(angle) * radius;
      dustPositions[i * 3 + 1] = -2.4 + rand() * 7.2;
      dustPositions[i * 3 + 2] = Math.sin(angle) * radius * 0.7 - 2.0;
      const c = dustPalette[i % dustPalette.length];
      dustColors[i * 3] = c[0]; dustColors[i * 3 + 1] = c[1]; dustColors[i * 3 + 2] = c[2];
    }
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  dustGeometry.setAttribute("color", new THREE.BufferAttribute(dustColors, 3));
  const dustMaterial = new THREE.PointsMaterial({
    size: 0.16, map: getGlowTexture(), transparent: true, opacity: 0.5, vertexColors: true,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const dustPoints = new THREE.Points(dustGeometry, dustMaterial);
  dustPoints.frustumCulled = false;
  dustPoints.renderOrder = -2;
  scene.add(dustPoints);
  let dustSpeed = 0.65;
  function applyDust(tier: QualityTier) {
    const spec = ambientDustForTier(tier);
    dustGeometry.setDrawRange(0, Math.min(MAX_DUST, spec.count));
    dustMaterial.size = spec.size;
    dustMaterial.opacity = spec.opacity;
    dustSpeed = spec.speed;
  }
  applyDust(hintTier);

  const initialTier = hintTier;
  const adaptive = new AdaptiveQuality({ initial: initialTier, dwellMs: 10_000 });
  let currentTier: QualityTier = adaptive.getTier();
  let manualTier: QualityTier | null = options.quality ?? null;
  let renderScale = hintTier === "low" ? 0.65 : 1;
  let sampleFrames = 0, sampleTotalMs = 0;
  const qualityListeners: Array<(profile: ReturnType<typeof qualityProfile>) => void> = [];
  let lastInteraction = performance.now();
  function markInteraction() { lastInteraction = performance.now(); }

  function applyPixelRatio() {
    const profile = qualityProfile(currentTier);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap) * renderScale);
    resize();
  }
  function resize() {
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  function setTier(tier: QualityTier, manual = true) {
    currentTier = tier;
    manualTier = manual ? tier : null;
    adaptive.setTier(tier);
    const profile = qualityProfile(tier);
    renderScale = tier === "low" ? 0.65 : 1;
    env.setShadows(profile.shadows, profile.shadowMapSize);
    env.setPropDensity(profile.propDensity);
    applyDust(tier);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap));
    for (const listener of qualityListeners) listener(profile);
    resize();
    options.onQualityChange?.(tier);
  }
  function onQuality(fn: (profile: ReturnType<typeof qualityProfile>) => void) { qualityListeners.push(fn); fn(qualityProfile(currentTier)); }

  let observer: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") { observer = new ResizeObserver(() => resize()); observer.observe(container); }
  window.addEventListener("resize", resize);
  window.addEventListener("wheel", markInteraction, { passive: true });
  window.addEventListener("pointerdown", markInteraction, { passive: true });
  renderer.domElement.addEventListener("webglcontextlost", (event) => { event.preventDefault(); options.onContextLost?.(); });

  let stopped = false;
  let statsFrames = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  renderer.setAnimationLoop(() => {
    if (stopped) return;
    const now = performance.now();
    const rawDeltaMs = now - lastTime;
    const deltaMs = DETERMINISTIC ? 1000 / 60 : rawDeltaMs;
    lastTime = now;
    const dt = Math.min(0.1, deltaMs / 1000);
    elapsed += dt;
    if (manualTier === null && !DETERMINISTIC) {
      const nextTier = adaptive.recordFrame(deltaMs);
      if (nextTier !== currentTier) {
        currentTier = nextTier;
        const profile = qualityProfile(currentTier);
        env.setShadows(profile.shadows, profile.shadowMapSize);
        env.setPropDensity(profile.propDensity);
        applyDust(currentTier);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap) * renderScale);
        for (const listener of qualityListeners) listener(profile);
        options.onQualityChange?.(currentTier);
        resize();
      }
    }
    sampleFrames++; sampleTotalMs += deltaMs;
    if (!DETERMINISTIC && sampleFrames >= 45) {
      const avg = sampleTotalMs / sampleFrames; sampleFrames = 0; sampleTotalMs = 0;
      const profile = qualityProfile(currentTier);
      const next = nextRenderScale(renderScale, avg, profile.frameBudgetMs);
      if (Math.abs(next - renderScale) > 0.001) { renderScale = next; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap) * renderScale); resize(); }
    }
    const nextTheme: LabTheme = typeof document !== "undefined" && (document.documentElement.dataset.labTheme === "day" || document.documentElement.dataset.theme === "light") ? "day" : "night";
    if (nextTheme !== currentTheme) { currentTheme = nextTheme; env.setTheme(currentTheme); }
    if (!reducedMotion && !document.hidden) {
      dustPoints.rotation.y += dt * 0.012 * dustSpeed;
      dustPoints.position.y = Math.sin(elapsed * 0.11) * 0.12;
    }
    controls.update(dt);
    loopCallback(dt, elapsed);
    renderer.render(scene, camera);
    if (++statsFrames >= 5) {
      statsFrames = 0;
      const el = renderer.domElement;
      el.dataset.drawCalls = String(renderer.info.render.calls);
      el.dataset.triangles = String(renderer.info.render.triangles);
      el.dataset.pixelRatio = String(renderer.getPixelRatio());
    }
  });
  let loopCallback: (dt: number, elapsed: number) => void = () => undefined;

  return {
    renderer, scene, camera, controls, env, reducedMotion,
    getTier: () => currentTier, setTier, tickQuality: () => undefined, applyPixelRatio, resize, onQuality,
    start(loop) { loopCallback = loop; lastTime = performance.now(); },
    stop() { stopped = true; renderer.setAnimationLoop(null); },
    dispose() {
      stopped = true;
      renderer.setAnimationLoop(null);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("wheel", markInteraction);
      window.removeEventListener("pointerdown", markInteraction);
      env.dispose();
      dustGeometry.dispose();
      dustMaterial.dispose();
      controls.dispose();
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch { /* ignore */ }
      renderer.domElement.remove();
    },
    markInteraction
  };
}

// ---------------------------------------------------------------------------
// Reactions scene: glossy 3D glass beaker + flask, lit liquid, pooled particles.
// ---------------------------------------------------------------------------
export interface ReactionRenderState {
  active: boolean;
  effects: string[];
  rate: number;
  glow: number;
  color: string;
  temperature: number;
  steam: boolean;
  colorWave: boolean;
  shimmer: number;
  energyDirection?: "exothermic" | "endothermic" | "neutral";
  /** Stage 73 teaching timeline: 0..1 scrubs the reaction progression; null/undefined plays live. */
  timeline?: number | null;
}
export interface ReactionRenderer {
  setReaction(state: ReactionRenderState): void;
  setQuality(tier: QualityTier, manual?: boolean): void;
  getQuality(): string;
  resize(): void;
  captureImage(): string;
  getStats(): LabStats;
  dispose(): void;
}

export function createReactionRenderer(container: HTMLElement, options: LabRendererOptions = {}): ReactionRenderer {
  const stage = createStageCore(container, options, [0.6, 2.9, 7.4], [0, 0.55, 0]);
  const { scene, env, controls } = stage;
  controls.minDistance = 4.5; controls.maxDistance = 16;

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xcfeaff, roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.34, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide
  });
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8, roughness: 0.12, metalness: 0.06, emissive: 0x0c4a6e, emissiveIntensity: 0.5, transparent: true, opacity: 0.9, envMapIntensity: 1.3
  });
  const liquidMatB = liquidMat.clone();
  const glassGroup = new THREE.Group();
  scene.add(glassGroup);
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [glassMat, liquidMat, liquidMatB];

  function buildBeaker(x: number, scale: number, isFlask: boolean, liquid: THREE.MeshStandardMaterial) {
    const group = new THREE.Group();
    const wallGeo = isFlask ? new THREE.SphereGeometry(0.72, 36, 24) : new THREE.CylinderGeometry(0.66, 0.6, 1.35, 36, 1, true);
    const wall = new THREE.Mesh(wallGeo, glassMat);
    if (isFlask) { wall.scale.set(1, 0.96, 1); wall.position.y = 0.76; } else { wall.position.y = 0.68; }
    wall.renderOrder = 3; group.add(wall); geos.push(wallGeo);
    const floorGeo = isFlask ? new THREE.SphereGeometry(0.6, 28, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5) : new THREE.CylinderGeometry(0.6, 0.6, 0.05, 32);
    const floor = new THREE.Mesh(floorGeo, glassMat);
    if (isFlask) floor.position.y = 0.76; else floor.position.y = 0.02;
    floor.renderOrder = 2; group.add(floor); geos.push(floorGeo);
    if (isFlask) {
      const neckGeo = new THREE.CylinderGeometry(0.2, 0.24, 0.72, 24, 1, true);
      const neck = new THREE.Mesh(neckGeo, glassMat); neck.position.y = 1.78; neck.renderOrder = 3; group.add(neck); geos.push(neckGeo);
      const rimGeo = new THREE.TorusGeometry(0.2, 0.03, 8, 28);
      const rim = new THREE.Mesh(rimGeo, glassMat); rim.rotation.x = Math.PI / 2; rim.position.y = 2.14; group.add(rim); geos.push(rimGeo);
    } else {
      const rimGeo = new THREE.TorusGeometry(0.66, 0.035, 8, 36);
      const rim = new THREE.Mesh(rimGeo, glassMat); rim.rotation.x = Math.PI / 2; rim.position.y = 1.35; group.add(rim); geos.push(rimGeo);
      const spoutGeo = new THREE.TorusGeometry(0.18, 0.03, 6, 16, Math.PI);
      const spout = new THREE.Mesh(spoutGeo, glassMat); spout.position.set(0.56, 1.38, 0); spout.rotation.z = -0.5; group.add(spout); geos.push(spoutGeo);
    }
    const liquidGeo = isFlask ? new THREE.SphereGeometry(0.58, 30, 20) : new THREE.CylinderGeometry(0.54, 0.5, 0.78, 30);
    const liq = new THREE.Mesh(liquidGeo, liquid);
    if (isFlask) { liq.scale.set(1, 0.74, 1); liq.position.y = 0.62; } else { liq.position.y = 0.41; }
    liq.renderOrder = 1; group.add(liq); geos.push(liquidGeo);
    const surfGeo = isFlask ? new THREE.CircleGeometry(0.47, 28) : new THREE.CircleGeometry(0.54, 30);
    const surf = new THREE.Mesh(surfGeo, liquid); surf.rotation.x = -Math.PI / 2;
    surf.position.y = isFlask ? 1.06 : 0.8; surf.renderOrder = 2; group.add(surf); geos.push(surfGeo);
    const ringGeo = new THREE.TorusGeometry(0.7, 0.03, 8, 36);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    mats.push(ring.material as THREE.Material);
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.02; group.add(ring); geos.push(ringGeo);
    group.position.set(x, -1.05, 0);
    group.scale.setScalar(scale);
    glassGroup.add(group);
    return { group, liq, surf, ring, liquid };
  }
  const beaker = buildBeaker(-1.95, 0.95, false, liquidMat);
  const flask = buildBeaker(1.95, 0.92, true, liquidMatB);
  const centerFlask = buildBeaker(0, 1.08, true, liquidMat);
  const vessels = [beaker, flask, centerFlask];
  const reactionShadows = [
    addLabContactShadow(scene, -1.95, -1.05, 0, 1.15),
    addLabContactShadow(scene, 1.95, -1.05, 0, 1.05),
    addLabContactShadow(scene, 0, -1.05, 0, 1.25)
  ];

  const pool = new ParticlePool(particleCapForTier(stage.getTier()));
  pool.gravity = 0.0; pool.drag = 0.05;
  scene.add(pool.points);
  const flameGeo = new THREE.ConeGeometry(0.28, 0.7, 16, 1, true);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.position.set(0, 0.55, 0);
  scene.add(flame);
  const glowLight = new THREE.PointLight(0xf97316, 0, 12, 2);
  glowLight.position.set(0, 0.4, 1.2);
  scene.add(glowLight);

  let reaction: ReactionRenderState = {
    active: false, effects: [], rate: 0.9, glow: 0.25, color: "#38bdf8", temperature: 298,
    steam: false, colorWave: false, shimmer: 0, energyDirection: "neutral", timeline: null
  };
  const tmpColor = new THREE.Color();
  const coldTint = new THREE.Color(0x93c5fd);
  let spawnCarry = 0;
  let spawnCap = 6;
  let activeAge = 0;
  let wasActive = false;
  stage.onQuality((profile) => {
    pool.setPixelRatio(stage.renderer.getPixelRatio());
    spawnCap = profile.tier === "low" ? 2 : profile.tier === "medium" ? 4 : 6;
    if (stage.reducedMotion) spawnCap = 1;
    stage.env.bench.visible = true;
  });

  stage.start((dt, elapsed) => {
    const t = elapsed;
    const color = reaction.color || "#38bdf8";
    const endothermic = reaction.energyDirection === "endothermic";
    const scrubbing = reaction.timeline !== null && reaction.timeline !== undefined && reaction.active;
    if (scrubbing) {
      activeAge = Math.max(0, Math.min(1, reaction.timeline as number)) * 2.4;
      wasActive = true;
    } else if (reaction.active) {
      if (!wasActive) activeAge = 0;
      activeAge += dt;
      wasActive = true;
    } else {
      wasActive = false;
      activeAge = 0;
    }
    // Pour + product morph cue: liquid rises after Mix and the centre vessel swirls.
    const pour = reaction.active ? Math.min(1, 0.4 + activeAge / 0.9) : 1;
    const swirl = reaction.active && activeAge < 1.3 ? Math.sin(activeAge * 9) * 0.08 * (1 - activeAge / 1.3) : 0;
    tmpColor.set(color);
    liquidMat.color.copy(tmpColor).multiplyScalar(endothermic ? 0.7 : 0.82);
    if (endothermic) liquidMat.color.lerp(coldTint, 0.3);
    liquidMat.emissive.copy(tmpColor).multiplyScalar(0.35);
    liquidMat.emissiveIntensity = (endothermic ? 0.2 : 0.35) + reaction.glow * (endothermic ? 0.55 : 0.9) + (reaction.effects.includes("heat") ? reaction.shimmer * 0.4 : 0);
    liquidMatB.color.copy(tmpColor).offsetHSL(endothermic ? -0.05 : 0.04, 0.05, 0.02);
    if (endothermic) liquidMatB.color.lerp(coldTint, 0.25);
    liquidMatB.emissive.copy(tmpColor).multiplyScalar(0.3);
    liquidMatB.emissiveIntensity = 0.3 + reaction.glow * (endothermic ? 0.4 : 0.7);
    const radius = stage.getTier() === "low" ? 0.9 : 1.0;
    if (reaction.colorWave && reaction.active) {
      liquidMatB.color.offsetHSL(Math.sin(t * 1.6 * radius) * 0.08, 0, Math.sin(t * 2.1) * 0.05);
      centerFlask.liquid.color.offsetHSL(Math.sin(t * 1.2 + 1) * 0.1, 0.05, 0);
    }
    const motionScale = endothermic ? 0.65 : 1;
    for (const vessel of vessels) {
      vessel.liq.scale.y = pour * (1 + Math.sin(t * (1.4 + reaction.rate) * motionScale + vessel.group.position.x) * 0.025);
      vessel.ring.scale.setScalar(1 + Math.sin(t * 3 * motionScale + vessel.group.position.x) * 0.05);
      (vessel.ring.material as THREE.MeshBasicMaterial).opacity = 0.24 + reaction.glow * 0.5;
    }
    centerFlask.group.rotation.z = swirl;
    flameMat.opacity = reaction.active && reaction.effects.includes("flame") && !endothermic ? 0.78 + Math.sin(t * 8) * 0.16 : 0;
    flame.scale.y = 1 + Math.sin(t * 7) * 0.16;
    glowLight.intensity = reaction.active ? reaction.glow * (reaction.effects.includes("flame") && !endothermic ? 16 : 8) : 0;
    glowLight.color.set(endothermic ? 0x7dd3fc : reaction.effects.includes("flame") ? 0xf97316 : color);

    // Data-driven emitters: rate ties spawn frequency to reaction rate.
    const rate = Math.max(0.35, reaction.rate * (endothermic ? 0.65 : 1));
    const stepDt = scrubbing ? 0 : dt;
    spawnCarry += stepDt * rate * 26;
    const spawns = Math.min(spawnCap, Math.floor(spawnCarry));
    spawnCarry -= spawns;
    if (reaction.active && spawns > 0) {
      for (let s = 0; s < spawns; s++) {
        const vesselPick = s % 3;
        const vx = vesselPick === 0 ? -1.95 : vesselPick === 1 ? 1.95 : 0;
        const baseY = vesselPick === 2 ? -0.05 : -0.2;
        if (reaction.effects.includes("bubbles")) {
          pool.spawn(vx + (fxRand() - 0.5) * 0.6, baseY + fxRand() * 0.35, (fxRand() - 0.5) * 0.4,
            (fxRand() - 0.5) * 0.1, 0.55 + rate * 0.35 + fxRand() * 0.25, (fxRand() - 0.5) * 0.1,
            0.9 + fxRand() * 0.8, 8 + fxRand() * 10, 0.75, 0.95, 1.0);
        }
        if (reaction.steam || reaction.effects.includes("heat") || reaction.effects.includes("smoke")) {
          const smoke = reaction.effects.includes("smoke") || reaction.effects.includes("heat");
          pool.spawn(vx + (fxRand() - 0.5) * 0.5, baseY + 0.65 + fxRand() * 0.3, (fxRand() - 0.5) * 0.4,
            (fxRand() - 0.5) * 0.25, 0.7 + rate * 0.3, (fxRand() - 0.5) * 0.2,
            1.3 + fxRand() * 0.9, 14 + fxRand() * 10, smoke ? 0.72 : 0.92, smoke ? 0.76 : 0.96, smoke ? 0.84 : 1.0);
        }
        if (reaction.effects.includes("precipitate")) {
          pool.spawn(vx + (fxRand() - 0.5) * 0.75, baseY + 0.35 + fxRand() * 0.3, (fxRand() - 0.5) * 0.45,
            (fxRand() - 0.5) * 0.08, -0.28 - fxRand() * 0.25, (fxRand() - 0.5) * 0.08,
            1.4 + fxRand() * 0.8, 10 + fxRand() * 8, 0.98, 0.82, 0.35);
        }
        if (reaction.effects.includes("flame") || reaction.effects.includes("heat")) {
          pool.spawn((fxRand() - 0.5) * 0.5, 0.15 + fxRand() * 0.35, (fxRand() - 0.5) * 0.4,
            (fxRand() - 0.5) * 0.35, 0.9 + fxRand() * 0.8, (fxRand() - 0.5) * 0.3,
            0.5 + fxRand() * 0.45, 14 + fxRand() * 10, 1.0, 0.55 + fxRand() * 0.25, 0.2);
        }
        if (reaction.effects.includes("color")) {
          pool.spawn((fxRand() - 0.5) * 2.6, baseY + fxRand() * 0.5, (fxRand() - 0.5) * 0.5,
            0, 0.22 + rate * 0.15, 0, 1.2 + fxRand(), 12 + fxRand() * 10, tmpColor.r, tmpColor.g, tmpColor.b);
        }
        if (!reaction.effects.length && reaction.glow > 0.3) {
          pool.spawn(vx + (fxRand() - 0.5) * 0.5, baseY + fxRand() * 0.4, (fxRand() - 0.5) * 0.3,
            (fxRand() - 0.5) * 0.1, 0.35 + fxRand() * 0.3, (fxRand() - 0.5) * 0.1,
            1.0 + fxRand() * 0.7, 7 + fxRand() * 8, 0.7, 0.9, 1.0);
        }
      }
    } else if (!reaction.active && spawns > 0 && reaction.glow > 0.3) {
      // Gentle idle shimmer so a fresh reactions screen is alive before mixing.
      for (let s = 0; s < spawns; s++) {
        const pick = s % 2 === 0 ? -1.95 : 1.95;
        pool.spawn(pick + (fxRand() - 0.5) * 0.5, -0.15 + fxRand() * 0.3, (fxRand() - 0.5) * 0.3,
          0, 0.3 + fxRand() * 0.2, 0, 1.1 + fxRand() * 0.6, 6 + fxRand() * 6, 0.65, 0.9, 1.0);
      }
    }
    pool.update(stepDt);
    if (stage.reducedMotion) pool.update(0);
  });

  return {
    setReaction(next) { reaction = { ...next }; },
    setQuality(tier, manual = true) { stage.setTier(tier, manual); pool.setPixelRatio(stage.renderer.getPixelRatio()); },
    getQuality() { return stage.getTier(); },
    resize() { stage.resize(); },
    captureImage() { return stage.renderer.domElement.toDataURL("image/png"); },
    getStats() { return { drawCalls: stage.renderer.info.render.calls, triangles: stage.renderer.info.render.triangles, geometries: stage.renderer.info.memory.geometries, textures: stage.renderer.info.memory.textures }; },
    dispose() { stage.dispose(); pool.dispose(); glassMat.dispose(); liquidMat.dispose(); liquidMatB.dispose(); flameGeo.dispose(); flameMat.dispose(); for (const sh of reactionShadows) { sh.geometry.dispose(); (sh.material as THREE.Material).dispose(); } for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); }
  };
}

// ---------------------------------------------------------------------------
// States scene: glossy 3D particles in a glass chamber responding to T and P.
// ---------------------------------------------------------------------------
export type StatePhase = "solid" | "liquid" | "gas" | "plasma" | "unknown";
export interface StatesRenderState {
  phase: StatePhase;
  temperature: number;
  pressure: number;
  speedFactor: number;
  color: string;
  substanceKey: string;
}
export interface StatesRenderer {
  setState(state: StatesRenderState): void;
  setQuality(tier: QualityTier, manual?: boolean): void;
  getQuality(): string;
  resize(): void;
  captureImage(): string;
  getStats(): LabStats;
  dispose(): void;
}

export function createStatesRenderer(container: HTMLElement, options: LabRendererOptions = {}): StatesRenderer {
  const stage = createStageCore(container, options, [0.4, 2.5, 7.6], [0, 0.2, 0]);
  const { scene, env } = stage;
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xcfeaff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.24, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide
  });
  const chamberGeo = new THREE.CylinderGeometry(2.15, 2.15, 3.1, 40, 1, true);
  const chamber = new THREE.Mesh(chamberGeo, glassMat);
  chamber.position.y = 0.35; chamber.renderOrder = 3; scene.add(chamber);
  const baseGeo = new THREE.CylinderGeometry(2.28, 2.35, 0.16, 40);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x12224a, roughness: 0.25, metalness: 0.5, envMapIntensity: 1.0 });
  const base = new THREE.Mesh(baseGeo, baseMat); base.position.y = -1.2; base.receiveShadow = true; scene.add(base);
  const statesShadow = addLabContactShadow(scene, 0, -1.31, 0, 3.4);
  const glowGeo = new THREE.TorusGeometry(2.2, 0.035, 8, 48);
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
  const glowRing = new THREE.Mesh(glowGeo, glowMat); glowRing.rotation.x = Math.PI / 2; glowRing.position.y = -1.1; scene.add(glowRing);

  const MAX_PARTICLES = 220;
  const sphereGeo = new THREE.SphereGeometry(1, 22, 16);
  const atomMat = createAtomMaterial({ emissiveIntensity: 1.35, envMapIntensity: 1.55 });
  const mesh = new THREE.InstancedMesh(sphereGeo, atomMat, MAX_PARTICLES);
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
  const pool = new ParticlePool(particleCapForTier(stage.getTier()));
  scene.add(pool.points);
  const stateLight = new THREE.PointLight(0x38bdf8, 7, 20, 2);
  stateLight.position.set(0, 1.4, 3.2);
  scene.add(stateLight);

  const phaseEnergy = { solid: 0.05, liquid: 0.42, gas: 0.85, plasma: 1.2, unknown: 0.3 } as const;
  const pos = new Float32Array(MAX_PARTICLES * 3);
  const vel = new Float32Array(MAX_PARTICLES * 3);
  let activeCount = 54;
  let seededKey = "";
  let smoothedEnergy = 0.4;
  let smoothedTemp = 0.4;
  let smoothedPressure = 1;
  let targetColor = new THREE.Color("#38bdf8");
  let currentVisualColor = new THREE.Color("#38bdf8");
  let phaseFlashStart = -10;
  let previousPhase: StatePhase = "unknown";
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const plasmaHot = new THREE.Color("#fef08a");
  const whiteTint = new THREE.Color("#ffffff");
  let state: StatesRenderState = { phase: "liquid", temperature: 298, pressure: 1, speedFactor: 1, color: "#38bdf8", substanceKey: "water" };

  function rand(i: number, salt: number) { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); }
  function seedPositions(key: string, phase: StatePhase) {
    seededKey = key;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (phase === "solid") {
        const cols = 5, rows = 5, layers = 3;
        const ix = i % cols, iy = Math.floor(i / cols) % rows, iz = Math.floor(i / (cols * rows)) % layers;
        pos[i * 3] = (ix - (cols - 1) / 2) * 0.62 + (rand(i, 1) - 0.5) * 0.06;
        pos[i * 3 + 1] = -0.95 + iy * 0.62 + (rand(i, 2) - 0.5) * 0.06;
        pos[i * 3 + 2] = (iz - (layers - 1) / 2) * 0.62 + (rand(i, 3) - 0.5) * 0.06;
      } else {
        const angle = rand(i, 4) * Math.PI * 2;
        const radius = Math.sqrt(rand(i, 5)) * 1.65;
        pos[i * 3] = Math.cos(angle) * radius;
        pos[i * 3 + 1] = (phase === "liquid" ? -0.95 + rand(i, 6) * 1.15 : -0.85 + rand(i, 6) * 1.85);
        pos[i * 3 + 2] = Math.sin(angle) * radius;
      }
      vel[i * 3] = (rand(i, 7) - 0.5) * 0.6;
      vel[i * 3 + 1] = (rand(i, 8) - 0.5) * 0.6;
      vel[i * 3 + 2] = (rand(i, 9) - 0.5) * 0.6;
    }
  }
  seedPositions("water", "liquid");
  stage.onQuality((profile) => {
    activeCount = profile.tier === "low" ? 54 : profile.tier === "medium" ? 84 : profile.tier === "high" ? 120 : 150;
    mesh.count = activeCount;
    pool.setPixelRatio(stage.renderer.getPixelRatio());
  });

  stage.start((dt, elapsed) => {
    const targetEnergy = phaseEnergy[state.phase] ?? 0.3;
    const tempNorm = Math.max(0, Math.min(1.2, (state.temperature - 50) / 1000));
    const blend = Math.min(1, dt * 3.2);
    smoothedEnergy += (Math.max(targetEnergy, tempNorm * 0.9) - smoothedEnergy) * blend;
    smoothedTemp += (tempNorm - smoothedTemp) * blend;
    smoothedPressure += (Math.max(0.2, Math.min(10, state.pressure)) - smoothedPressure) * blend;
    targetColor.set(state.color || "#38bdf8");
    currentVisualColor.lerp(targetColor, Math.min(1, dt * 4));
    const speed = (0.35 + smoothedEnergy * 2.2) * Math.max(0.45, Math.min(2.4, state.speedFactor)) * (stage.reducedMotion ? 0 : 1);
    if (state.substanceKey !== seededKey) seedPositions(state.substanceKey, state.phase);
    if (state.phase !== previousPhase) {
      previousPhase = state.phase;
      phaseFlashStart = elapsed;
      for (let s = 0; s < 14; s++) {
        const a = (s / 14) * Math.PI * 2;
        pool.spawn(Math.cos(a) * 1.6, -0.9, Math.sin(a) * 1.6, Math.cos(a) * 0.4, 0.9 + fxRand() * 0.7, Math.sin(a) * 0.4,
          0.8 + fxRand() * 0.5, 14 + fxRand() * 12, currentVisualColor.r, currentVisualColor.g, currentVisualColor.b);
      }
    }
    const spacing = stateSpacingFactor(state.temperature, state.pressure);
    const squeeze = 1 / spacing;
    const phase = state.phase;
    const wallR = 1.72 * Math.min(1.08, squeeze);
    const jiggle = stage.reducedMotion ? 0.01 : 0.04 + smoothedTemp * 0.18;
    for (let i = 0; i < activeCount; i++) {
      const ix = i * 3, iy = ix + 1, iz = ix + 2;
      const phaseOffset = i * 1.7;
      if (phase === "solid") {
        const cols = 5, rows = 5;
        const baseX = ((i % cols) - (cols - 1) / 2) * 0.62;
        const baseY = -0.95 + (Math.floor(i / cols) % rows) * 0.62;
        const baseZ = (Math.floor(i / (cols * rows)) - 1) * 0.62;
        const targetX = baseX + Math.sin(elapsed * (1.5 + smoothedTemp * 4) + phaseOffset) * jiggle;
        const targetY = baseY + Math.cos(elapsed * (1.7 + smoothedTemp * 4) + phaseOffset * 1.3) * jiggle;
        const targetZ = baseZ + Math.sin(elapsed * 1.9 + phaseOffset * 0.7) * jiggle;
        pos[ix] += (targetX - pos[ix]) * Math.min(1, dt * 6);
        pos[iy] += (targetY - pos[iy]) * Math.min(1, dt * 6);
        pos[iz] += (targetZ - pos[iz]) * Math.min(1, dt * 6);
      } else {
        vel[ix] += (Math.sin(elapsed * 0.7 + phaseOffset) * 0.25 + (rand(i, 11) - 0.5) * 0.4) * speed * dt * 6;
        vel[iy] += (Math.cos(elapsed * 0.55 + phaseOffset * 1.2) * 0.2 + (phase === "gas" ? -0.06 : 0.05)) * speed * dt * 6;
        vel[iz] += (Math.sin(elapsed * 0.63 + phaseOffset * 0.8) * 0.25 + (rand(i, 12) - 0.5) * 0.4) * speed * dt * 6;
        pos[ix] += vel[ix] * dt * (phase === "liquid" ? 0.9 : 1.7);
        pos[iy] += vel[iy] * dt * (phase === "liquid" ? 0.75 : 1.7);
        pos[iz] += vel[iz] * dt * (phase === "liquid" ? 0.9 : 1.7);
        const r = Math.hypot(pos[ix], pos[iz]);
        if (r > wallR) {
          const nx = pos[ix] / r, nz = pos[iz] / r;
          pos[ix] = nx * wallR; pos[iz] = nz * wallR;
          const dot = vel[ix] * nx + vel[iz] * nz;
          vel[ix] -= 1.7 * dot * nx; vel[iz] -= 1.7 * dot * nz;
        }
        const floorY = phase === "liquid" ? -0.98 : -1.08;
        const ceilY = phase === "liquid" ? 0.25 : 1.55;
        if (pos[iy] < floorY) { pos[iy] = floorY; vel[iy] = Math.abs(vel[iy]) * 0.7 + 0.15; }
        if (pos[iy] > ceilY) { pos[iy] = ceilY; vel[iy] = -Math.abs(vel[iy]) * 0.7; }
      }
      const radiusBase = phase === "gas" ? 0.155 : phase === "solid" ? 0.185 : 0.18;
      const radius = radiusBase * (1 + Math.sin(elapsed * 2.1 + phaseOffset) * 0.035);
      dummy.position.set(pos[ix], pos[iy] + 0.35, pos[iz]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(radius);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (phase === "plasma") {
        const flicker = 0.65 + Math.sin(elapsed * 6 + phaseOffset) * 0.35;
        color.copy(currentVisualColor).lerp(plasmaHot, 0.5).multiplyScalar(flicker + 0.4);
      } else {
        color.copy(currentVisualColor).lerp(whiteTint, 0.28 + Math.sin(phaseOffset) * 0.06);
      }
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    glowMat.color.copy(currentVisualColor);
    glowMat.opacity = 0.35 + smoothedEnergy * 0.45 + Math.max(0, 0.5 - (elapsed - phaseFlashStart)) * 0.4;
    stateLight.color.copy(currentVisualColor);
    stateLight.intensity = 4 + smoothedEnergy * 9 + Math.sin(elapsed * 2.2) * 0.6;
    if (state.phase === "gas" || state.phase === "plasma") {
      const emit = dt * (10 + smoothedEnergy * 14);
      if (fxRand() < emit) {
        pool.spawn((fxRand() - 0.5) * 2.8, 0.9 + fxRand() * 0.6, (fxRand() - 0.5) * 1.8,
          (fxRand() - 0.5) * 0.3, 0.5 + fxRand() * 0.5, (fxRand() - 0.5) * 0.3,
          1.1 + fxRand(), 8 + fxRand() * 8, currentVisualColor.r, currentVisualColor.g, currentVisualColor.b);
      }
    }
    pool.update(dt);
  });

  return {
    setState(next) {
      const phaseChanged = next.phase !== state.phase;
      state = { ...next };
      if (phaseChanged) { /* next frame seeds smooth transition + phase flash */ }
    },
    setQuality(tier, manual = true) { stage.setTier(tier, manual); },
    getQuality() { return stage.getTier(); },
    resize() { stage.resize(); },
    captureImage() { return stage.renderer.domElement.toDataURL("image/png"); },
    getStats() { return { drawCalls: stage.renderer.info.render.calls, triangles: stage.renderer.info.render.triangles, geometries: stage.renderer.info.memory.geometries, textures: stage.renderer.info.memory.textures }; },
    dispose() { stage.dispose(); pool.dispose(); mesh.geometry.dispose(); atomMat.dispose(); chamberGeo.dispose(); glassMat.dispose(); baseGeo.dispose(); baseMat.dispose(); glowGeo.dispose(); glowMat.dispose(); statesShadow.geometry.dispose(); (statesShadow.material as THREE.Material).dispose(); }
  };
}

// ---------------------------------------------------------------------------
// Sandbox physics scene: the same glossy 3D atoms, bonds and glass container.
// ---------------------------------------------------------------------------
export interface SandboxLikeParticle { id: number; element: string; x: number; y: number; vx: number; vy: number; }
export interface SandboxLikeState {
  width: number; height: number;
  particles: SandboxLikeParticle[];
  bonds: Array<{ a: number; b: number }>;
  container?: "beaker" | "flask" | "tube" | "petri";
}
export interface SandboxRenderer {
  render(state: SandboxLikeState): void;
  setQuality(tier: QualityTier, manual?: boolean): void;
  getQuality(): string;
  resize(): void;
  captureImage(): string;
  getStats(): LabStats;
  setTrails(enabled: boolean): void;
  dispose(): void;
}

const SANDBOX_RADII: Record<string, number> = { H: 8, C: 15, N: 14, O: 14, Cl: 17, Na: 19, S: 18, Mg: 17, Fe: 16, Cu: 16, He: 10, Ar: 14 };
const SANDBOX_COLORS: Record<string, string> = {
  H: "#f8fafc", C: "#5c6470", N: "#3050f8", O: "#ff3b30", Cl: "#1ff01f", Na: "#ab5cf2", S: "#ffff30",
  Mg: "#8aff00", Fe: "#e06633", Cu: "#c88033", He: "#d9ffff", Ar: "#80d1e3"
};

export function createSandboxRenderer(container: HTMLElement, options: LabRendererOptions = {}): SandboxRenderer {
  const stage = createStageCore(container, options, [0.2, 2.2, 9.4], [0, 0, 0]);
  const { scene, env } = stage;
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xcfeaff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.26, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide
  });
  const containerGroup = new THREE.Group();
  scene.add(containerGroup);
  const sandboxShadow = addLabContactShadow(scene, 0, -1.69, 0, 4.6);
  const vesselGeos: THREE.BufferGeometry[] = [];
  let vesselMesh: THREE.Mesh | null = null;
  let containerKind = "";
  function buildVessel(kind: "beaker" | "flask" | "tube" | "petri") {
    if (kind === containerKind) return;
    containerKind = kind;
    if (vesselMesh) { containerGroup.remove(vesselMesh); }
    if (vesselGeos.length) { for (const g of vesselGeos) g.dispose(); vesselGeos.length = 0; }
    let geo: THREE.BufferGeometry;
    if (kind === "flask") geo = new THREE.SphereGeometry(2.35, 40, 28);
    else if (kind === "tube") geo = new THREE.CylinderGeometry(1.15, 1.15, 4.4, 36, 1, true);
    else if (kind === "petri") geo = new THREE.CylinderGeometry(2.6, 2.55, 0.75, 44, 1, true);
    else geo = new THREE.CylinderGeometry(2.45, 2.3, 3.6, 40, 1, true);
    vesselGeos.push(geo);
    vesselMesh = new THREE.Mesh(geo, glassMat);
    if (kind === "flask") vesselMesh.position.y = 1.65;
    else if (kind === "tube") vesselMesh.position.y = 1.95;
    else if (kind === "petri") vesselMesh.position.y = 0.4;
    else vesselMesh.position.y = 1.8;
    vesselMesh.renderOrder = 4;
    containerGroup.add(vesselMesh);
    const ringGeo = new THREE.TorusGeometry(kind === "tube" ? 1.2 : kind === "petri" ? 2.6 : 2.48, 0.035, 8, 48);
    vesselGeos.push(ringGeo);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = kind === "petri" ? 0.4 : kind === "tube" ? 4.1 : 0.02;
    containerGroup.add(ring);
  }

  const MAX_PARTICLES = 360;
  const atomGeo = new THREE.SphereGeometry(1, 20, 14);
  const atomMat = createAtomMaterial({ emissiveIntensity: 0.85, envMapIntensity: 1.55 });
  const atomMesh = new THREE.InstancedMesh(atomGeo, atomMat, MAX_PARTICLES);
  atomMesh.castShadow = true; atomMesh.receiveShadow = true; atomMesh.frustumCulled = false;
  scene.add(atomMesh);
  const MAX_BONDS = 420;
  const bondGeo = new THREE.CylinderGeometry(1, 1, 1, 10, 1);
  const bondMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.18, envMapIntensity: 1.0 });
  const bondMesh = new THREE.InstancedMesh(bondGeo, bondMat, MAX_BONDS);
  bondMesh.frustumCulled = false;
  scene.add(bondMesh);
  const pool = new ParticlePool(particleCapForTier(stage.getTier()));
  scene.add(pool.points);
  let trailsEnabled = Boolean(options.trails);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0);
  const startVec = new THREE.Vector3();
  const endVec = new THREE.Vector3();
  const dirVec = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const posMap = new Map<number, { x: number; y: number; z: number; r: number }>();
  let elapsed = 0;

  stage.onQuality((profile) => {
    pool.setPixelRatio(stage.renderer.getPixelRatio());
    stage.env.bench.visible = true;
    bondMesh.visible = profile.tier !== "low" || true;
  });

  return {
    render(state) {
      buildVessel(state.container ?? "beaker");
      const scale = Math.min(8.2 / Math.max(1, state.width), 6.4 / Math.max(1, state.height));
      const cx = state.width / 2, cy = state.height / 2;
      const count = Math.min(MAX_PARTICLES, state.particles.length);
      posMap.clear();
      for (let i = 0; i < count; i++) {
        const p = state.particles[i];
        const radius = (SANDBOX_RADII[p.element] ?? 13) * scale * 0.95;
        const x = (p.x - cx) * scale;
        const y = -(p.y - cy) * scale + 0.2;
        const z = (((p.id * 37) % 100) / 100 - 0.5) * 1.4;
        posMap.set(p.id, { x, y, z, r: radius });
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(radius);
        dummy.updateMatrix();
        atomMesh.setMatrixAt(i, dummy.matrix);
        color.set(SANDBOX_COLORS[p.element] ?? ELEMENT_COLORS[p.element] ?? "#94a3b8");
        atomMesh.setColorAt(i, color);
        if (trailsEnabled && !stage.reducedMotion && count > 0 && i % Math.max(1, Math.ceil(count / 24)) === 0) {
          pool.spawn(x, y, z, 0, 0, 0, 0.48, Math.max(5, radius * 1.15), color.r, color.g, color.b);
        }
      }
      atomMesh.count = count;
      atomMesh.instanceMatrix.needsUpdate = true;
      if (atomMesh.instanceColor) atomMesh.instanceColor.needsUpdate = true;
      let bondCount = 0;
      for (let i = 0; i < state.bonds.length && bondCount < MAX_BONDS; i++) {
        const bond = state.bonds[i];
        const a = posMap.get(bond.a), b = posMap.get(bond.b);
        if (!a || !b) continue;
        startVec.set(a.x, a.y, a.z); endVec.set(b.x, b.y, b.z);
        dirVec.copy(endVec).sub(startVec);
        const length = dirVec.length();
        if (length < 0.001) continue;
        const unit = dirVec.normalize();
        quat.setFromUnitVectors(up, unit);
        dummy.position.copy(startVec).addScaledVector(dirVec, 0.5);
        dummy.quaternion.copy(quat);
        dummy.scale.set(0.075, length, 0.075);
        dummy.updateMatrix();
        bondMesh.setMatrixAt(bondCount++, dummy.matrix);
      }
      bondMesh.count = bondCount;
      bondMesh.instanceMatrix.needsUpdate = true;
      // Heat shimmer particles when energy is high; backdrop light warms with kinetic energy.
      let speedSum = 0;
      for (let i = 0; i < state.particles.length; i++) { const p = state.particles[i]; speedSum += Math.hypot(p.vx, p.vy); }
      const avgSpeed = speedSum / Math.max(1, state.particles.length);
      const heatNorm = Math.max(0, Math.min(1, avgSpeed / 160));
      env.fill.color.setHSL(0.56 - heatNorm * 0.5, 0.75, 0.55);
      env.fill.intensity = 10 + heatNorm * 12;
      if (avgSpeed > 70 && fxRand() < Math.min(0.7, avgSpeed / 400)) {
        pool.spawn((fxRand() - 0.5) * 4.5, -2.2 + fxRand() * 1.2, (fxRand() - 0.5) * 1.6,
          (fxRand() - 0.5) * 0.4, 0.8 + fxRand() * 0.7, (fxRand() - 0.5) * 0.3,
          0.8 + fxRand() * 0.8, 12 + fxRand() * 10, 1.0, 0.55, 0.2);
      }
      pool.update(1 / 60);
      stage.controls.update(1 / 60);
      stage.renderer.render(stage.scene, stage.camera);
      const el = stage.renderer.domElement;
      el.dataset.drawCalls = String(stage.renderer.info.render.calls);
      el.dataset.triangles = String(stage.renderer.info.render.triangles);
      el.dataset.pixelRatio = String(stage.renderer.getPixelRatio());
    },
    setQuality(tier, manual = true) { stage.setTier(tier, manual); },
    getQuality() { return stage.getTier(); },
    resize() { stage.resize(); },
    setTrails(enabled: boolean) { trailsEnabled = enabled; if (!enabled) pool.clear(); },
    captureImage() {
      stage.controls.update(0);
      stage.renderer.render(stage.scene, stage.camera);
      return stage.renderer.domElement.toDataURL("image/png");
    },
    getStats() { return { drawCalls: stage.renderer.info.render.calls, triangles: stage.renderer.info.render.triangles, geometries: stage.renderer.info.memory.geometries, textures: stage.renderer.info.memory.textures }; },
    dispose() {
      stage.dispose(); pool.dispose();
      sandboxShadow.geometry.dispose(); (sandboxShadow.material as THREE.Material).dispose();
      atomGeo.dispose(); atomMat.dispose(); bondGeo.dispose(); bondMat.dispose(); glassMat.dispose();
      for (const g of vesselGeos) g.dispose();
    }
  };
}
