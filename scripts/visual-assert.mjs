// Stage 50/57 — Anti-paper pixel assertions for Atomia visual proof.
// A screenshot passes only if the molecule region shows a lit 3D scene:
//   (a) >= 40 distinct colors (5-bit RGB buckets) in the molecule region
//   (b) luminance gradient across the lit form (p98 - p2 >= 80, bright specular present)
//   (c) depth cue: dark shaded/occluded pixels and local edge detail present
//   (d) two frames 500 ms apart differ (animation alive; reduced-motion exempt, checked separately)
//   (e) background is a lab scene/gradient, not plain paper white.
// Thresholds are intentionally strong: a flat 2D/paper render MUST fail.
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

export const ANTI_PAPER_THRESHOLDS = {
  minDistinctColors: 40,
  minLuminanceRange: 80,
  minBrightFraction: 0.006,
  minShadowFraction: 0.015,
  minEdgeDensity: 0.012,
  minBackgroundDistinctColors: 18,
  maxBackgroundNearWhiteFraction: 0.55,
  minFrameDiffFraction: 0.0015
};

function lum(r, g, b) { return 0.2126 * r + 0.7152 * g + 0.0722 * b; }

export function clampRegion(region, width, height) {
  const x = Math.max(0, Math.min(width - 1, Math.floor(region?.x ?? 0)));
  const y = Math.max(0, Math.min(height - 1, Math.floor(region?.y ?? 0)));
  const w = Math.max(1, Math.min(width - x, Math.floor(region?.w ?? width)));
  const h = Math.max(1, Math.min(height - y, Math.floor(region?.h ?? height)));
  return { x, y, w, h };
}

/** Analyse a PNG buffer. `region` is the molecule/canvas area; default whole image. */
export function analyzeImage(pngBuffer, options = {}) {
  const png = PNG.sync.read(pngBuffer);
  return analyzePng(png, options);
}

export function analyzePng(png, options = {}) {
  const { width, height, data } = png;
  // Default: analyse the central 60% ("stage") and sample the surrounding border as lab backdrop.
  const explicitRegion = options.region;
  const region = clampRegion(explicitRegion ?? { x: Math.floor(width * 0.2), y: Math.floor(height * 0.2), w: Math.floor(width * 0.6), h: Math.floor(height * 0.6) }, width, height);
  const thresholds = { ...ANTI_PAPER_THRESHOLDS, ...(options.thresholds ?? {}) };
  const colors = new Set();
  let count = 0, lumSum = 0, lumSq = 0, bright = 0, shadow = 0, edges = 0, edgePairs = 0;
  const lums = [];
  for (let y = region.y; y < region.y + region.h; y++) {
    for (let x = region.x; x < region.x + region.w; x++) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const l = lum(r, g, b);
      lums.push(l);
      count++; lumSum += l; lumSq += l * l;
      if (l >= 185) bright++;
      if (l <= 48) shadow++;
      colors.add(((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3));
      if (x > region.x && y > region.y) {
        const left = lum(data[i - 4], data[i - 3], data[i - 2]);
        const up = lum(data[i - width * 4], data[i - width * 4 + 1], data[i - width * 4 + 2]);
        edgePairs++;
        if (Math.abs(l - left) > 14 || Math.abs(l - up) > 14) edges++;
      }
    }
  }
  lums.sort((a, b) => a - b);
  const pct = (p) => lums[Math.min(lums.length - 1, Math.max(0, Math.floor((lums.length - 1) * p)))] ?? 0;
  const mean = count ? lumSum / count : 0;
  const variance = count ? Math.max(0, lumSq / count - mean * mean) : 0;
  const distinctColors = colors.size;
  const luminanceRange = pct(0.98) - pct(0.02);
  const brightFraction = count ? bright / count : 0;
  const shadowFraction = count ? shadow / count : 0;
  const edgeDensity = edgePairs ? edges / edgePairs : 0;

  // Background ring: border bands outside the molecule region (top/bottom/left/right strips) or image corners.
  const bgColors = new Set();
  let bgCount = 0, bgNearWhite = 0;
  const addBg = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    if (!explicitRegion && x >= region.x && x < region.x + region.w && y >= region.y && y < region.y + region.h) return;
    const i = (y * width + x) * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    bgColors.add(((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3));
    const l = lum(r, g, b);
    bgCount++;
    if (l > 238) bgNearWhite++;
  };
  const step = Math.max(1, Math.floor(Math.min(width, height) / 160));
  if (explicitRegion) {
    // Sample a border ring inside the scene canvas: proves the WebGL backdrop is a lab scene, not paper.
    const insetX = Math.max(2, Math.floor(region.w * 0.08));
    const insetY = Math.max(2, Math.floor(region.h * 0.08));
    for (let y = region.y; y < region.y + region.h; y += Math.max(1, Math.floor(step / 2))) {
      for (let x = region.x; x < region.x + insetX; x += Math.max(1, Math.floor(step / 2))) addBg(x, y);
      for (let x = region.x + region.w - insetX; x < region.x + region.w; x += Math.max(1, Math.floor(step / 2))) addBg(x, y);
    }
    for (let x = region.x; x < region.x + region.w; x += Math.max(1, Math.floor(step / 2))) {
      for (let y = region.y; y < region.y + insetY; y += Math.max(1, Math.floor(step / 2))) addBg(x, y);
      for (let y = region.y + region.h - insetY; y < region.y + region.h; y += Math.max(1, Math.floor(step / 2))) addBg(x, y);
    }
  } else {
    const bands = [
      [0, Math.floor(width * 0.12)], [Math.floor(width * 0.88), width],
      [0, Math.floor(height * 0.12)], [Math.floor(height * 0.88), height]
    ];
    for (let y = 0; y < height; y += step) {
      for (let x = bands[0][0]; x < bands[0][1]; x += step) addBg(x, y);
      for (let x = bands[1][0]; x < bands[1][1]; x += step) addBg(x, y);
    }
    for (let x = 0; x < width; x += step) {
      for (let y = bands[2][0]; y < bands[2][1]; y += step) addBg(x, y);
      for (let y = bands[3][0]; y < bands[3][1]; y += step) addBg(x, y);
    }
  }
  const backgroundDistinctColors = bgColors.size;
  const backgroundNearWhiteFraction = bgCount ? bgNearWhite / bgCount : 1;

  const metrics = {
    width, height, region,
    distinctColors, luminanceRange: Math.round(luminanceRange * 10) / 10,
    meanLuminance: Math.round(mean * 10) / 10,
    luminanceStdDev: Math.round(Math.sqrt(variance) * 10) / 10,
    brightFraction: Math.round(brightFraction * 10000) / 10000,
    shadowFraction: Math.round(shadowFraction * 10000) / 10000,
    edgeDensity: Math.round(edgeDensity * 10000) / 10000,
    backgroundDistinctColors,
    backgroundNearWhiteFraction: Math.round(backgroundNearWhiteFraction * 10000) / 10000
  };
  const failures = [];
  if (metrics.distinctColors < thresholds.minDistinctColors) failures.push(`distinctColors ${metrics.distinctColors} < ${thresholds.minDistinctColors}`);
  if (metrics.luminanceRange < thresholds.minLuminanceRange) failures.push(`luminanceRange ${metrics.luminanceRange} < ${thresholds.minLuminanceRange}`);
  if (metrics.brightFraction < thresholds.minBrightFraction) failures.push(`brightFraction ${metrics.brightFraction} < ${thresholds.minBrightFraction}`);
  if (metrics.shadowFraction < thresholds.minShadowFraction) failures.push(`shadowFraction ${metrics.shadowFraction} < ${thresholds.minShadowFraction}`);
  if (metrics.edgeDensity < thresholds.minEdgeDensity) failures.push(`edgeDensity ${metrics.edgeDensity} < ${thresholds.minEdgeDensity}`);
  if (metrics.backgroundDistinctColors < thresholds.minBackgroundDistinctColors) failures.push(`backgroundDistinctColors ${metrics.backgroundDistinctColors} < ${thresholds.minBackgroundDistinctColors}`);
  if (metrics.backgroundNearWhiteFraction > thresholds.maxBackgroundNearWhiteFraction) failures.push(`backgroundNearWhiteFraction ${metrics.backgroundNearWhiteFraction} > ${thresholds.maxBackgroundNearWhiteFraction}`);
  return { metrics, thresholds, failures, pass: failures.length === 0 };
}

/** Fraction of pixels differing noticeably between two same-size PNG buffers. */
export function frameDiffFraction(pngA, pngB, region) {
  const a = PNG.sync.read(pngA), b = PNG.sync.read(pngB);
  if (a.width !== b.width || a.height !== b.height) return 1;
  const r = clampRegion(region, a.width, a.height);
  let changed = 0, total = 0;
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) {
      const i = (y * a.width + x) * 4;
      const d = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]);
      if (d > 18) changed++;
      total++;
    }
  }
  return total ? changed / total : 0;
}

/** Evaluate anti-paper assertions including optional 500ms frame pair. */
export function evaluateAntiPaper({ png, region, secondFrame, reducedMotion = false, thresholds }) {
  const result = analyzeImage(png, { region, thresholds });
  const mergedThresholds = result.thresholds;
  if (secondFrame) {
    const diff = frameDiffFraction(png, secondFrame, region);
    result.metrics.frameDiffFraction = Math.round(diff * 10000) / 10000;
    if (!reducedMotion && diff < mergedThresholds.minFrameDiffFraction) {
      result.failures.push(`frameDiffFraction ${result.metrics.frameDiffFraction} < ${mergedThresholds.minFrameDiffFraction}`);
    }
    result.pass = result.failures.length === 0;
  }
  return result;
}

/** Generate a deliberate flat 2D "paper" fixture: flat circles + lines on near-white paper. */
export function makeFlatFixturePng(width = 640, height = 480) {
  const png = new PNG({ width, height });
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      // plain paper background with faint horizontal ruling
      const paper = 248 - (y % 32 < 2 ? 8 : 0);
      png.data[i] = paper; png.data[i + 1] = paper; png.data[i + 2] = paper - 2; png.data[i + 3] = 255;
    }
  }
  const disc = (cx, cy, radius, color) => {
    for (let y = Math.max(0, cy - radius); y < Math.min(height, cy + radius); y++) {
      for (let x = Math.max(0, cx - radius); x < Math.min(width, cx + radius); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= radius * radius) {
          const i = (y * width + x) * 4;
          png.data[i] = color[0]; png.data[i + 1] = color[1]; png.data[i + 2] = color[2]; png.data[i + 3] = 255;
        }
      }
    }
  };
  // flat water molecule: flat red O + two flat white H circles, 2D lines
  const line = (x0, y0, x1, y1) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + ((x1 - x0) * s) / Math.max(1, steps));
      const y = Math.round(y0 + ((y1 - y0) * s) / Math.max(1, steps));
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
        const i = (yy * width + xx) * 4;
        png.data[i] = 148; png.data[i + 1] = 163; png.data[i + 2] = 184; png.data[i + 3] = 255;
      }
    }
  };
  line(320, 200, 240, 300); line(320, 200, 400, 300);
  disc(320, 200, 56, [220, 38, 38]);
  disc(240, 300, 34, [241, 245, 249]);
  disc(400, 300, 34, [241, 245, 249]);
  return PNG.sync.write(png);
}

function runCli() {
  const args = process.argv.slice(2);
  const dir = args[0] ?? path.join(process.cwd(), "docs", "screenshots");
  const outJson = args[1] ?? null;
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".png")).sort() : [];
  const rows = [];
  for (const file of files) {
    const png = fs.readFileSync(path.join(dir, file));
    const result = analyzeImage(png);
    rows.push({ file, ...result });
    console.log(`${result.pass ? "PASS" : "FAIL"} ${file} colors=${result.metrics.distinctColors} range=${result.metrics.luminanceRange} bright=${result.metrics.brightFraction} shadow=${result.metrics.shadowFraction} edges=${result.metrics.edgeDensity} bgColors=${result.metrics.backgroundDistinctColors} bgWhite=${result.metrics.backgroundNearWhiteFraction}`);
  }
  const flat = analyzeImage(makeFlatFixturePng());
  console.log(`FLAT FIXTURE (must FAIL): ${flat.pass ? "PASS (BUG)" : "FAIL as expected"} colors=${flat.metrics.distinctColors} range=${flat.metrics.luminanceRange} bright=${flat.metrics.brightFraction} shadow=${flat.metrics.shadowFraction} bgWhite=${flat.metrics.backgroundNearWhiteFraction}`);
  if (outJson) fs.writeFileSync(outJson, JSON.stringify({ thresholds: ANTI_PAPER_THRESHOLDS, flatFixture: flat, screenshots: rows }, null, 2));
  if (flat.pass) process.exit(2);
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) runCli();
