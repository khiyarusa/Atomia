// Stage 51/54 — Shared WebGL lab environment: gradient backdrop, glossy bench,
// glassware silhouettes and bokeh glow. Used by molecule, reaction, states and
// sandbox scenes so every screen sits inside the same colorful laboratory.
import * as THREE from "three";

export type LabTheme = "night" | "day";

export function makeEnvironmentTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128; canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(0.5, 0.5);
    const sky = ctx.createLinearGradient(0, 0, 0, 128);
    sky.addColorStop(0, "#102451"); sky.addColorStop(0.42, "#2b4f92"); sky.addColorStop(0.55, "#3a5790");
    sky.addColorStop(0.7, "#182850"); sky.addColorStop(1, "#070c1a");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 256, 128);
    // Bright softbox highlights for crisp glossy specular reflections.
    const box = (x: number, y: number, w: number, h: number, color: string) => {
      const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h));
      g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(x - w, y - h, w * 3, h * 3);
    };
    box(42, 18, 46, 26, "rgba(255,255,255,0.98)");
    box(170, 24, 38, 22, "rgba(255,244,220,0.85)");
    box(112, 62, 40, 18, "rgba(125,211,252,0.75)");
    box(226, 70, 30, 18, "rgba(244,114,182,0.6)");
    box(12, 88, 34, 16, "rgba(52,211,153,0.45)");
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function makeLabBackdropTexture(theme: LabTheme): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const night = theme !== "day";
    const base = ctx.createLinearGradient(0, 0, 0, 512);
    if (night) {
      base.addColorStop(0, "#1a2b52");
      base.addColorStop(0.45, "#29467e");
      base.addColorStop(0.78, "#3a3270");
      base.addColorStop(1, "#1b2a4a");
    } else {
      base.addColorStop(0, "#9bc0ff");
      base.addColorStop(0.36, "#9fb1f5");
      base.addColorStop(0.66, "#6352b2");
      base.addColorStop(1, "#3f5096");
    }
    ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512);
    const blob = (x: number, y: number, r: number, color: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
    };
    if (night) {
      blob(120, 130, 230, "rgba(56,189,248,0.42)");
      blob(400, 170, 250, "rgba(168,85,247,0.38)");
      blob(300, 420, 260, "rgba(244,114,182,0.30)");
      blob(90, 420, 190, "rgba(52,211,153,0.26)");
      blob(440, 380, 190, "rgba(251,191,36,0.22)");
    } else {
      blob(110, 130, 240, "rgba(56,189,248,0.50)");
      blob(420, 160, 250, "rgba(139,92,246,0.46)");
      blob(330, 420, 250, "rgba(251,146,60,0.38)");
      blob(90, 430, 200, "rgba(16,185,129,0.34)");
      blob(470, 360, 170, "rgba(251,191,36,0.22)");
    }
    // subtle bench horizon glow
    const horizon = ctx.createLinearGradient(0, 320, 0, 512);
    horizon.addColorStop(0, "rgba(0,0,0,0)");
    horizon.addColorStop(0.55, night ? "rgba(125,211,252,0.16)" : "rgba(255,255,255,0.20)");
    horizon.addColorStop(1, night ? "rgba(16,24,52,0.20)" : "rgba(30,44,94,0.22)");
    ctx.fillStyle = horizon; ctx.fillRect(0, 0, 512, 512);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export interface LabEnvironment {
  group: THREE.Group;
  bench: THREE.Mesh;
  key: THREE.DirectionalLight;
  rim: THREE.PointLight;
  fill: THREE.PointLight;
  hemi: THREE.HemisphereLight;
  setTheme(theme: LabTheme): void;
  layout(extent: number, center: THREE.Vector3): void;
  setShadows(enabled: boolean, mapSize: number): void;
  /** v7 §4.6: 1 full props, 0.6 reduced (hide distant silhouettes), 0 bench+backdrop only. */
  setPropDensity(density: number): void;
  dispose(): void;
}

export function createLabEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene, initialTheme: LabTheme = "night", useEnvMap = true): LabEnvironment {
  // v7 exposure tune: night keeps glossy highlights without clipping; day stays airy but unblown.
  renderer.toneMappingExposure = initialTheme === "day" ? 0.76 : 1.32;
  const nightTexture = makeLabBackdropTexture("night");
  const dayTexture = makeLabBackdropTexture("day");
  let theme: LabTheme = initialTheme;
  scene.background = theme === "day" ? dayTexture : nightTexture;

  let envTexture: THREE.Texture | null = null;
  let envTarget: THREE.WebGLRenderTarget | null = null;
  if (useEnvMap) {
    const envSource = makeEnvironmentTexture();
    const pmrem = new THREE.PMREMGenerator(renderer);
    envTarget = pmrem.fromEquirectangular(envSource);
    envTexture = envTarget.texture;
    scene.environment = envTexture;
    envSource.dispose();
    pmrem.dispose();
  }

  const group = new THREE.Group();
  group.name = "lab-environment";
  scene.add(group);

  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1a1440, theme === "day" ? 1.25 : 1.0);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 3.3);
  key.position.set(4.5, 7.5, 5.5);
  key.castShadow = true;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  scene.add(key.target);
  const rim = new THREE.PointLight(0x7dd3fc, 26, 40, 2);
  rim.position.set(-4.5, 2.4, -4.5);
  scene.add(rim);
  const fill = new THREE.PointLight(0xf472b6, 12, 32, 2);
  fill.position.set(3.5, -2.6, 4.5);
  scene.add(fill);
  const emeraldAccent = new THREE.PointLight(0x34d399, 9, 28, 2);
  emeraldAccent.position.set(-3.2, 1.2, 3.8);
  scene.add(emeraldAccent);
  const amberAccent = new THREE.PointLight(0xfbbf24, 8, 26, 2);
  amberAccent.position.set(3.6, 1.8, -3.2);
  scene.add(amberAccent);

  // Glossy laboratory bench.
  const benchMaterial = new THREE.MeshStandardMaterial({
    color: theme === "day" ? 0x5576b5 : 0x35528f,
    roughness: 0.28, metalness: 0.30,
    emissive: theme === "day" ? 0x223a66 : 0x18305c, emissiveIntensity: theme === "day" ? 0.35 : 0.45,
    envMapIntensity: 0.95
  });
  const bench = new THREE.Mesh(new THREE.PlaneGeometry(60, 34), benchMaterial);
  bench.rotation.x = -Math.PI / 2;
  bench.position.y = -1.7;
  bench.receiveShadow = true;
  group.add(bench);

  const glassMaterials: THREE.Material[] = [];
  const glassGeometries: THREE.BufferGeometry[] = [];
  const glassGroup = new THREE.Group();
  const silhouetteGroup = new THREE.Group();
  group.add(glassGroup);
  glassGroup.add(silhouetteGroup);
  let propDensity = 1;
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbfe6ff, roughness: 0.06, metalness: 0.0,
    transparent: true, opacity: theme === "day" ? 0.28 : 0.22, envMapIntensity: 1.0,
    depthWrite: false
  });
  glassMaterials.push(glassMat);
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee, roughness: 0.12, metalness: 0.05, transparent: true,
    opacity: 0.55, emissive: 0x0e7490, emissiveIntensity: 0.55, depthWrite: false
  });
  glassMaterials.push(liquidMat);
  const pinkLiquidMat = liquidMat.clone();
  pinkLiquidMat.color.set(0xf472b6); pinkLiquidMat.emissive.set(0x9d174d); pinkLiquidMat.emissiveIntensity = 0.55;
  glassMaterials.push(pinkLiquidMat);
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 64; shadowCanvas.height = 64;
  {
    const sctx = shadowCanvas.getContext("2d");
    if (sctx) {
      const g = sctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      g.addColorStop(0, "rgba(0,0,0,0.92)"); g.addColorStop(0.55, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = g; sctx.fillRect(0, 0, 64, 64);
    }
  }
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
  const contactShadowMat = new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, opacity: 0.9, depthWrite: false });
  glassMaterials.push(contactShadowMat);
  const contactShadowGeo = new THREE.CircleGeometry(1, 24);
  glassGeometries.push(contactShadowGeo);
  const addPropShadow = (holder: THREE.Group, radius: number) => {
    const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.setScalar(radius);
    shadow.position.y = 0.015;
    shadow.renderOrder = 1;
    holder.add(shadow);
  };
  const greenLiquidMat = liquidMat.clone();
  greenLiquidMat.color.set(0x34d399); greenLiquidMat.emissive.set(0x047857); greenLiquidMat.emissiveIntensity = 0.55;
  glassMaterials.push(greenLiquidMat);
  const amberLiquidMat = liquidMat.clone();
  amberLiquidMat.color.set(0xfbbf24); amberLiquidMat.emissive.set(0xb45309); amberLiquidMat.emissiveIntensity = 0.5;
  glassMaterials.push(amberLiquidMat);

  const addBeaker = (x: number, z: number, scale: number, liquid: boolean, mat: THREE.Material = liquidMat) => {
    const holder = new THREE.Group();
    const wallGeo = new THREE.CylinderGeometry(0.62, 0.56, 1.25, 28, 1, true);
    const wall = new THREE.Mesh(wallGeo, glassMat);
    wall.position.y = 0.62; holder.add(wall);
    const floorGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.05, 28);
    const floor = new THREE.Mesh(floorGeo, glassMat); floor.position.y = 0.02; holder.add(floor);
    const rimGeo = new THREE.TorusGeometry(0.62, 0.028, 8, 32);
    const rimMesh = new THREE.Mesh(rimGeo, glassMat); rimMesh.rotation.x = Math.PI / 2; rimMesh.position.y = 1.25; holder.add(rimMesh);
    glassGeometries.push(wallGeo, floorGeo, rimGeo);
    if (liquid) {
      const liqGeo = new THREE.CylinderGeometry(0.52, 0.48, 0.72, 24);
      const liq = new THREE.Mesh(liqGeo, mat);
      liq.position.y = 0.38; holder.add(liq);
      glassGeometries.push(liqGeo);
      const surfaceGeo = new THREE.CircleGeometry(0.52, 24);
      const surface = new THREE.Mesh(surfaceGeo, mat);
      surface.rotation.x = -Math.PI / 2; surface.position.y = 0.74; holder.add(surface);
      glassGeometries.push(surfaceGeo);
    }
    addPropShadow(holder, 0.95);
    holder.position.set(x, 0, z);
    holder.scale.setScalar(scale);
    glassGroup.add(holder);
  };
  const addFlask = (x: number, z: number, scale: number, pink: boolean, mat: THREE.Material = pink ? pinkLiquidMat : liquidMat) => {
    const holder = new THREE.Group();
    const bodyGeo = new THREE.SphereGeometry(0.7, 28, 20);
    const body = new THREE.Mesh(bodyGeo, glassMat);
    body.scale.set(1, 0.95, 1); body.position.y = 0.72; holder.add(body);
    const neckGeo = new THREE.CylinderGeometry(0.2, 0.22, 0.62, 20, 1, true);
    const neck = new THREE.Mesh(neckGeo, glassMat); neck.position.y = 1.55; holder.add(neck);
    const liqGeo = new THREE.SphereGeometry(0.56, 24, 16);
    const liq = new THREE.Mesh(liqGeo, mat);
    liq.scale.set(1, 0.72, 1); liq.position.y = 0.54; holder.add(liq);
    glassGeometries.push(bodyGeo, neckGeo, liqGeo);
    addPropShadow(holder, 1.0);
    holder.position.set(x, 0, z);
    holder.scale.setScalar(scale);
    glassGroup.add(holder);
  };
  addFlask(-3.1, -2.2, 1.0, false, liquidMat);
  addBeaker(3.2, -1.9, 0.95, true, pinkLiquidMat);
  addBeaker(-4.4, -4.4, 1.45, false, greenLiquidMat);
  addFlask(4.3, -4.8, 1.55, true, amberLiquidMat);
  addBeaker(0.6, -5.6, 1.2, true, pinkLiquidMat);
  // Stage 75 — colourful periodic-table wall poster behind the bench (plan §3.5 set dressing).
  const posterCanvas = document.createElement("canvas");
  posterCanvas.width = 512; posterCanvas.height = 280;
  {
    const pctx = posterCanvas.getContext("2d");
    if (pctx) {
      pctx.fillStyle = "#0c1630"; pctx.fillRect(0, 0, 512, 280);
      const hues = [0, 40, 110, 180, 260, 320];
      const cols = 3, rows = 2, pad = 14;
      const tw = (512 - pad * 2 - (cols - 1) * 12) / cols;
      const th = (280 - pad * 2 - 44 - (rows - 1) * 12) / rows;
      pctx.fillStyle = "#e2e8f0";
      pctx.fillRect(pad, pad, 160, 14);
      pctx.font = "bold 14px system-ui, sans-serif";
      pctx.fillText("PERIODIC TABLE", pad, 56);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hue = hues[(c + r * 3) % hues.length];
          pctx.fillStyle = `hsl(${hue} 100% 36%)`;
          const x = pad + c * (tw + 12);
          const y = pad + 42 + r * (th + 12);
          pctx.fillRect(x, y, tw, th);
          pctx.fillStyle = "rgba(255,255,255,0.92)";
          pctx.fillRect(x + 12, y + 14, 30, 30);
          pctx.fillRect(x + 12, y + th - 26, Math.max(14, tw - 28), 9);
          pctx.fillStyle = "rgba(0,0,0,0.22)";
          for (let gx2 = 0; gx2 < 4; gx2++) pctx.fillRect(x + 12 + gx2 * ((tw - 30) / 4), y + 58, (tw - 30) / 4 - 4, th - 96);
        }
      }
    }
  }
  const posterTexture = new THREE.CanvasTexture(posterCanvas);
  posterTexture.colorSpace = THREE.SRGBColorSpace;
  const posterMat = new THREE.MeshBasicMaterial({ map: posterTexture, transparent: true, opacity: 0.92 });
  const posterGeo = new THREE.PlaneGeometry(18, 9.8);
  const poster = new THREE.Mesh(posterGeo, posterMat);
  poster.position.set(0, 1.6, -11.5);
  group.add(poster);

  const benchGrid = new THREE.GridHelper(28, 18, 0x7dd3fc, 0x60a5fa);
  const benchGridMat = benchGrid.material as THREE.Material;
  benchGridMat.transparent = true; benchGridMat.opacity = 0.22; benchGridMat.depthWrite = false;
  group.add(benchGrid);

  const silhouetteMat = new THREE.MeshBasicMaterial({
    color: theme === "day" ? 0x475f8f : 0x7dd3fc, transparent: true, opacity: theme === "day" ? 0.07 : 0.10, depthWrite: false
  });
  glassMaterials.push(silhouetteMat);
  for (const [x, z, s] of [[-5.6, -7.5, 2.1], [5.8, -7.2, 2.3], [0, -9, 2.6]] as const) {
    const geo = new THREE.CylinderGeometry(0.55, 0.8, 2.1, 14, 1, true);
    const mesh = new THREE.Mesh(geo, silhouetteMat);
    mesh.position.set(x, 0.9, z); mesh.scale.setScalar(s);
    silhouetteGroup.add(mesh); glassGeometries.push(geo);
  }

  function setTheme(next: LabTheme) {
    theme = next;
    scene.background = theme === "day" ? dayTexture : nightTexture;
    benchMaterial.color.set(theme === "day" ? 0x5576b5 : 0x35528f);
    benchMaterial.emissive.set(theme === "day" ? 0x223a66 : 0x18305c);
    benchMaterial.emissiveIntensity = theme === "day" ? 0.35 : 0.45;
    renderer.toneMappingExposure = theme === "day" ? 1.12 : 1.48;
    silhouetteMat.opacity = theme === "day" ? 0.08 : 0.12;
    hemi.intensity = theme === "day" ? 1.3 : 1.1;
    glassMat.opacity = theme === "day" ? 0.26 : 0.20;
  }

  function layout(extent: number, center: THREE.Vector3) {
    const e = Math.max(1.2, extent);
    bench.position.set(center.x, -e * 0.78, center.z);
    benchGrid.position.set(center.x, -e * 0.78 + 0.02, center.z);
    benchMaterial.roughness = 0.32;
    glassGroup.position.set(center.x * 0.25, -e * 0.78 + 0.02, -Math.max(2.2, e * 0.55));
    glassGroup.scale.setScalar(Math.max(0.9, Math.min(2.2, e * 0.55)));
    key.target.position.set(center.x, center.y, center.z);
    key.position.set(center.x + 4.5, center.y + 7.5, center.z + 5.5);
    const shadowSize = Math.max(4, e * 2.1);
    if (key.shadow.camera) {
      key.shadow.camera.left = -shadowSize; key.shadow.camera.right = shadowSize;
      key.shadow.camera.top = shadowSize; key.shadow.camera.bottom = -shadowSize;
      key.shadow.camera.near = 0.5; key.shadow.camera.far = 40;
      key.shadow.camera.updateProjectionMatrix();
    }
  }

  function setPropDensity(density: number) {
    propDensity = Math.max(0, Math.min(1, Number.isFinite(density) ? density : 1));
    // Low (0) keeps bench+backdrop only; reduced (0.6) keeps nearby glassware, hides far silhouettes; full (1) shows all.
    glassGroup.visible = propDensity > 0.05;
    silhouetteGroup.visible = propDensity >= 0.9;
    for (let i = 0; i < glassGroup.children.length; i++) {
      const child = glassGroup.children[i];
      if (child === silhouetteGroup) continue;
      child.visible = propDensity >= 0.9 ? true : (i % 2 === 0);
    }
  }

  function setShadows(enabled: boolean, mapSize: number) {
    key.castShadow = enabled;
    if (key.shadow.mapSize.width !== mapSize || key.shadow.mapSize.height !== mapSize) {
      key.shadow.mapSize.set(mapSize, mapSize);
      key.shadow.map?.dispose();
      (key.shadow as unknown as { map: THREE.WebGLRenderTarget | null }).map = null;
    }
  }

  function dispose() {
    scene.remove(group); scene.remove(hemi); scene.remove(key); scene.remove(rim); scene.remove(fill);
    scene.remove(emeraldAccent); scene.remove(amberAccent);
    scene.remove(key.target);
    bench.geometry.dispose(); benchMaterial.dispose();
    benchGrid.geometry.dispose(); benchGridMat.dispose();
    for (const geo of glassGeometries) geo.dispose();
    for (const mat of glassMaterials) mat.dispose();
    nightTexture.dispose(); dayTexture.dispose(); shadowTexture.dispose();
    posterGeo.dispose(); posterMat.dispose(); posterTexture.dispose();
    envTexture?.dispose();
    envTarget?.dispose();
    scene.background = null;
    scene.environment = null;
  }

  return { group, bench, key, rim, fill, hemi, setTheme, layout, setShadows, setPropDensity, dispose };
}
