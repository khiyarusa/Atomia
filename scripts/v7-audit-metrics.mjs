#!/usr/bin/env node
// Stage 75 — Atomia v7 screenshot truth metrics (plan §5.2).
// Pure functions + CLI. Computes the full plan §5.2 metric set on a screenshot
// (or its 3D canvas region), optional 500 ms motion frame, and scene hash.
// Thresholds are locked in scripts/v7-gates.config.json at or above plan floors.
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

export const V7_METRIC_FLOORS = {
  uniqueColors: 800,
  entropy: 5.5,
  luminanceStdDev: 28,
  edgeDensity: 0.025,
  saturatedShare: 0.08,
  largestFlatShare: 0.45,
  highlightMin: 0.001,
  highlightMax: 0.12,
  shadowMin: 0.001,
  shadowMax: 0.12,
  subjectCoverageMin: 0.2,
  subjectCoverageMax: 0.85,
  hueBins: 6,
  animationDeltaMin: 0.005,
  animationDeltaMax: 0.4,
  phashMinDistance: 12
};

const SOBEL_THRESHOLD = 24; // normalized Sobel magnitude (0..255) above which a pixel counts as an edge

function lum(r, g, b) { return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function rgbToHsv(r, g, b) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d > 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

export function analyzeAuditPng(png, region) {
  const { width, height, data } = png;
  const r = region ?? { x: 0, y: 0, w: width, h: height };
  const x0 = Math.max(0, Math.min(width - 1, Math.floor(r.x)));
  const y0 = Math.max(0, Math.min(height - 1, Math.floor(r.y)));
  const x1 = Math.max(x0 + 1, Math.min(width, x0 + Math.floor(r.w)));
  const y1 = Math.max(y0 + 1, Math.min(height, y0 + Math.floor(r.h)));
  const w = x1 - x0, h = y1 - y0;
  const colors = new Map();
  const lumHist = new Array(256).fill(0);
  const hueHist = new Array(12).fill(0);
  let n = 0, lumSum = 0, lumSq = 0, sat = 0, hi = 0, sh = 0;
  const L = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = ((y + y0) * width + (x + x0)) * 4;
      const R = data[i], G = data[i + 1], B = data[i + 2];
      const l = lum(R, G, B);
      L[y * w + x] = l;
      const lumIndex = Math.max(0, Math.min(255, Math.round(l)));
      lumHist[lumIndex]++;
      const [hue, s] = rgbToHsv(R, G, B);
      if (s > 0.25) { sat++; hueHist[Math.min(11, Math.floor(hue / 30))]++; }
      if (l > 0.92 * 255) hi++;
      if (l < 0.08 * 255) sh++;
      const key = ((R >> 3) << 10) | ((G >> 3) << 5) | (B >> 3);
      colors.set(key, (colors.get(key) ?? 0) + 1);
      n++; lumSum += l; lumSq += l * l;
    }
  }
  // Sobel 3x3 edge density on luminance (threshold documented in SOBEL_THRESHOLD).
  let edges = 0, edgePairs = 0;
  const at = (x, y) => L[y * w + x];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const gx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
      const gy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
      edgePairs++;
      if (Math.hypot(gx, gy) / 4 > SOBEL_THRESHOLD) edges++;
    }
  }
  // Subject coverage: bounding box of significant salient components over a local blurred background (plan §3.6 / §5.2).
  const I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += L[y * w + x];
      I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row;
    }
  }
  const rad = Math.max(8, Math.round(Math.min(w, h) / 10));
  const boxMean = (x, y) => {
    const xa = Math.max(0, x - rad), xb = Math.min(w - 1, x + rad);
    const ya = Math.max(0, y - rad), yb = Math.min(h - 1, y + rad);
    const area = (xb - xa + 1) * (yb - ya + 1);
    return (I[(yb + 1) * (w + 1) + xb + 1] - I[ya * (w + 1) + xb + 1] - I[(yb + 1) * (w + 1) + xa] + I[ya * (w + 1) + xa]) / area;
  };
  const cell = Math.max(2, Math.floor(Math.min(w, h) / 80));
  const gw = Math.ceil(w / cell), gh = Math.ceil(h / cell);
  const mask = new Uint8Array(gw * gh);
  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      let count = 0, maxL = 0;
      for (let yy = gy * cell; yy < Math.min(h, (gy + 1) * cell); yy++) {
        for (let xx = gx * cell; xx < Math.min(w, (gx + 1) * cell); xx++) {
          const l = L[yy * w + xx];
          if (l - boxMean(xx, yy) > 20) count++;
          if (l > maxL) maxL = l;
        }
      }
      if (count >= cell * cell * 0.35 && maxL > 55) mask[gy * gw + gx] = 1;
    }
  }
  const seen = new Uint8Array(gw * gh);
  const comps = [];
  const neighbors = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  for (let i = 0; i < gw * gh; i++) {
    if (!mask[i] || seen[i]) continue;
    const stack = [i]; seen[i] = 1;
    let count = 0, minx = gw, maxx = 0, miny = gh, maxy = 0;
    while (stack.length) {
      const q = stack.pop();
      const qx = q % gw, qy = Math.floor(q / gw);
      count++;
      if (qx < minx) minx = qx; if (qx > maxx) maxx = qx;
      if (qy < miny) miny = qy; if (qy > maxy) maxy = qy;
      for (const [dx, dy] of neighbors) {
        const nx = qx + dx, ny = qy + dy;
        if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
        const ni = ny * gw + nx;
        if (mask[ni] && !seen[ni]) { seen[ni] = 1; stack.push(ni); }
      }
    }
    comps.push({ n: count, minx, maxx, miny, maxy });
  }
  comps.sort((a, b) => b.n - a.n);
  const minArea = Math.max(4, Math.round(gw * gh * 0.0008));
  const notBorder = (c) => c.minx > 1 && c.miny > 1 && c.maxx < gw - 2 && c.maxy < gh - 2;
  const candidates = comps.filter((c) => c.n >= minArea && notBorder(c));
  const largestKept = candidates[0]?.n ?? 0;
  // Ignore tiny speckle components (<12% of the main cluster) so dust/props don't inflate the subject bbox.
  let kept = candidates.filter((c) => c.n >= Math.max(minArea, Math.round(largestKept * 0.12))).slice(0, 12);
  if (kept.length === 0) kept = comps.filter((c) => c.n >= minArea).slice(0, 12);
  let subjectBboxShare = 0;
  if (kept.length) {
    let minx = gw, maxx = 0, miny = gh, maxy = 0;
    for (const c of kept) {
      minx = Math.min(minx, c.minx); maxx = Math.max(maxx, c.maxx);
      miny = Math.min(miny, c.miny); maxy = Math.max(maxy, c.maxy);
    }
    subjectBboxShare = ((maxx - minx + 1) * cell * (maxy - miny + 1) * cell) / (w * h);
  }
  let entropy = 0;
  for (const c of lumHist) { if (c > 0) { const p = c / n; entropy -= p * Math.log2(p); } }
  const mean = n ? lumSum / n : 0;
  const variance = n ? Math.max(0, lumSq / n - mean * mean) : 0;
  let largest = 0;
  for (const c of colors.values()) if (c > largest) largest = c;
  const hueBins = hueHist.filter((c) => sat > 0 && c / sat > 0.01).length;
  return {
    width: w, height: h,
    uniqueColors: colors.size,
    entropy: Math.round(entropy * 100) / 100,
    luminanceMean: Math.round(mean * 10) / 10,
    luminanceStdDev: Math.round(Math.sqrt(variance) * 10) / 10,
    edgeDensity: Math.round((edgePairs ? edges / edgePairs : 0) * 10000) / 10000,
    saturatedShare: Math.round(sat / n * 10000) / 10000,
    largestFlatShare: Math.round(largest / n * 10000) / 10000,
    highlightShare: Math.round(hi / n * 10000) / 10000,
    shadowShare: Math.round(sh / n * 10000) / 10000,
    subjectCoverage: Math.round(subjectBboxShare * 10000) / 10000,
    subjectBboxShare: Math.round(subjectBboxShare * 10000) / 10000,
    hueBins
  };
}

export function frameDelta(pngA, pngB, region) {
  if (pngA.width !== pngB.width || pngA.height !== pngB.height) return 1;
  const r = region ?? { x: 0, y: 0, w: pngA.width, h: pngA.height };
  const x0 = Math.max(0, Math.floor(r.x)), y0 = Math.max(0, Math.floor(r.y));
  const x1 = Math.min(pngA.width, x0 + Math.floor(r.w)), y1 = Math.min(pngA.height, y0 + Math.floor(r.h));
  let changed = 0, total = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * pngA.width + x) * 4;
      const d = Math.abs(pngA.data[i] - pngB.data[i]) + Math.abs(pngA.data[i + 1] - pngB.data[i + 1]) + Math.abs(pngA.data[i + 2] - pngB.data[i + 2]);
      if (d > 24) changed++;
      total++;
    }
  }
  return total ? changed / total : 0;
}

/** 64-bit perceptual hash (32x32 grayscale DCT, top-left 8x8 low frequencies, median threshold). */
export function phash(png, size = 8, region = null) {
  const { width, height, data } = png;
  const rx = region ? Math.max(0, Math.floor(region.x)) : 0;
  const ry = region ? Math.max(0, Math.floor(region.y)) : 0;
  const rw = region ? Math.min(width - rx, Math.floor(region.w)) : width;
  const rh = region ? Math.min(height - ry, Math.floor(region.h)) : height;
  const N = 32;
  const grid = new Float64Array(N * N);
  for (let gy = 0; gy < N; gy++) {
    for (let gx = 0; gx < N; gx++) {
      const sx = rx + Math.floor((gx / N) * rw), ex = Math.max(sx + 1, rx + Math.floor(((gx + 1) / N) * rw));
      const sy = ry + Math.floor((gy / N) * rh), ey = Math.max(sy + 1, ry + Math.floor(((gy + 1) / N) * rh));
      let sum = 0, count = 0;
      for (let y = sy; y < ey; y += Math.max(1, Math.floor((ey - sy) / 4))) {
        for (let x = sx; x < ex; x += Math.max(1, Math.floor((ex - sx) / 4))) {
          const i = (y * width + x) * 4;
          sum += lum(data[i], data[i + 1], data[i + 2]); count++;
        }
      }
      grid[gy * N + gx] = count ? sum / count : 0;
    }
  }
  const coeffs = [];
  for (let v = 0; v < size; v++) {
    for (let u = 0; u < size; u++) {
      if (u === 0 && v === 0) continue;
      let sum = 0;
      for (let y = 0; y < N; y++) {
        const cy = Math.cos(((2 * y + 1) * v * Math.PI) / (2 * N));
        for (let x = 0; x < N; x++) {
          sum += grid[y * N + x] * cy * Math.cos(((2 * x + 1) * u * Math.PI) / (2 * N));
        }
      }
      coeffs.push(sum);
    }
  }
  const sorted = [...coeffs].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  let hash = "0"; // DC bit placeholder so total = 64 bits
  for (const c of coeffs) hash += c >= median ? "1" : "0";
  return hash.slice(0, 64);
}
export function hamming(a, b) { let d = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) d++; return d; }

/** Tier floors: Low is ~25% lower on colour/edge/particle-driven metrics only (plan §5.2). */
export function tierFloors(tier = "high") {
  const f = { ...V7_METRIC_FLOORS };
  if (tier === "low") {
    f.uniqueColors = Math.round(f.uniqueColors * 0.75);
    f.edgeDensity = Math.round(f.edgeDensity * 0.75 * 10000) / 10000;
    f.saturatedShare = Math.round(f.saturatedShare * 0.75 * 10000) / 10000;
    f.hueBins = Math.ceil(f.hueBins * 0.75);
  }
  return f;
}

export function evaluateFloors(m, delta, tier = "high") {
  const f = tierFloors(tier);
  const fails = [];
  if (m.uniqueColors < f.uniqueColors) fails.push(`uniqueColors ${m.uniqueColors} < ${f.uniqueColors}`);
  if (m.entropy < f.entropy) fails.push(`entropy ${m.entropy} < ${f.entropy}`);
  if (m.luminanceStdDev < f.luminanceStdDev) fails.push(`lumStdDev ${m.luminanceStdDev} < ${f.luminanceStdDev}`);
  if (m.edgeDensity < f.edgeDensity) fails.push(`edgeDensity ${m.edgeDensity} < ${f.edgeDensity}`);
  if (m.saturatedShare < f.saturatedShare) fails.push(`saturatedShare ${m.saturatedShare} < ${f.saturatedShare}`);
  if (m.largestFlatShare > f.largestFlatShare) fails.push(`largestFlatShare ${m.largestFlatShare} > ${f.largestFlatShare}`);
  if (m.highlightShare < f.highlightMin || m.highlightShare > f.highlightMax) fails.push(`highlightShare ${m.highlightShare} outside ${f.highlightMin}-${f.highlightMax}`);
  if (m.shadowShare < f.shadowMin || m.shadowShare > f.shadowMax) fails.push(`shadowShare ${m.shadowShare} outside ${f.shadowMin}-${f.shadowMax}`);
  if (m.subjectCoverage < f.subjectCoverageMin || m.subjectCoverage > f.subjectCoverageMax) fails.push(`subjectCoverage ${m.subjectCoverage} outside ${f.subjectCoverageMin}-${f.subjectCoverageMax}`);
  if (m.hueBins < f.hueBins) fails.push(`hueBins ${m.hueBins} < ${f.hueBins}`);
  if (delta != null && (delta < f.animationDeltaMin || delta > f.animationDeltaMax)) fails.push(`animationDelta ${delta} outside ${f.animationDeltaMin}-${f.animationDeltaMax}`);
  return fails;
}

function runCli() {
  const dir = path.resolve(process.argv[2] || process.env.SCREENSHOT_OUT || "docs/screenshots");
  const outJson = process.argv[3] || process.env.V7_AUDIT_JSON || "v7-audit-metrics.json";
  const outMd = process.argv[4] || process.env.V7_AUDIT_MD || "v7-audit-metrics.md";
  const manifestPath = process.env.SCREENSHOT_MANIFEST || path.join(dir, "manifest.json");
  let manifest = null;
  if (fs.existsSync(manifestPath)) { try { manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")); } catch { /* ignore */ } }
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
  const rows = [];
  const hashes = {};
  for (const file of files) {
    const png = PNG.sync.read(fs.readFileSync(path.join(dir, file)));
    const entry = manifest?.shots?.[file];
    const region = entry?.scene ?? null;
    const tier = entry?.tier ?? "high";
    const m = analyzeAuditPng(png, region);
    let delta = null;
    if (entry?.motion) {
      const mp = path.resolve(dir, entry.motion);
      if (fs.existsSync(mp)) {
        const mpng = PNG.sync.read(fs.readFileSync(mp));
        delta = Math.round(frameDelta(png, mpng, region) * 10000) / 10000;
      }
    }
    const fails = evaluateFloors(m, delta, tier);
    hashes[file] = phash(png);
    rows.push({ file, region: region ?? "full-image", tier, ...m, animationDelta: delta, floorsFailed: fails.length, fails });
    console.log(`${fails.length === 0 ? "PASS" : "FAIL"} ${file} colors=${m.uniqueColors} entropy=${m.entropy} std=${m.luminanceStdDev} edge=${m.edgeDensity} sat=${m.saturatedShare} flat=${m.largestFlatShare} hi=${m.highlightShare} sh=${m.shadowShare} subj=${m.subjectCoverage} hues=${m.hueBins} delta=${delta ?? "n/a"} fails=${fails.length}`);
  }
  const heroFiles = ["home-en.png", "builder-en.png", "reactions-en.png", "periodic-en.png", "states-en.png", "sandbox-en.png", "gallery-en.png", "quests-en.png", "quiz-en.png"].filter((f) => hashes[f]);
  let minPair = 64, minPairNames = "";
  for (let i = 0; i < heroFiles.length; i++) {
    for (let j = i + 1; j < heroFiles.length; j++) {
      const d = hamming(hashes[heroFiles[i]], hashes[heroFiles[j]]);
      if (d < minPair) { minPair = d; minPairNames = `${heroFiles[i]} vs ${heroFiles[j]}`; }
    }
  }
  const summary = {
    generatedAt: new Date().toISOString(),
    dir: path.relative(process.cwd(), dir),
    manifestUsed: Boolean(manifest),
    floors: V7_METRIC_FLOORS,
    total: rows.length,
    passingFloors: rows.filter((r) => r.floorsFailed === 0).length,
    failingFloors: rows.filter((r) => r.floorsFailed > 0).length,
    crossSceneDiversity: { heroScenes: heroFiles.length, minPairHamming: heroFiles.length > 1 ? minPair : null, minPair: minPairNames, floor: V7_METRIC_FLOORS.phashMinDistance },
    rows
  };
  fs.writeFileSync(outJson, JSON.stringify(summary, null, 2));
  const md = [
    "# Atomia v7 — pixel metrics (plan §5.2)",
    "",
    `Generated: ${summary.generatedAt}`,
    `Directory: ${summary.dir} · manifest: ${summary.manifestUsed ? "yes (canvas regions + motion frames)" : "no (full-image metrics)"}`,
    `Rows: ${summary.total} · pass all floors: ${summary.passingFloors} · fail at least one floor: ${summary.failingFloors}`,
    `Cross-scene diversity (DCT pHash hamming, hero scenes): min ${summary.crossSceneDiversity.minPairHamming}/64 (${summary.crossSceneDiversity.minPair || "n/a"}) floor ≥${V7_METRIC_FLOORS.phashMinDistance}`,
    "",
    "| Shot | Region | Tier | Colors ≥800 | Entropy ≥5.5 | LumStd ≥28 | Edges ≥2.5% | Sat ≥8% | MaxFlat ≤45% | Hi 0.1–12% | Sh 0.1–12% | Subj 20–85% | Hues ≥6 | Anim 0.5–40% | Floors failed |",
    "| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...rows.map((r) => `| ${r.file} | ${typeof r.region === "string" ? r.region : `${r.region.w}x${r.region.h}`} | ${r.tier} | ${r.uniqueColors} | ${r.entropy} | ${r.luminanceStdDev} | ${(r.edgeDensity * 100).toFixed(2)}% | ${(r.saturatedShare * 100).toFixed(1)}% | ${(r.largestFlatShare * 100).toFixed(1)}% | ${(r.highlightShare * 100).toFixed(2)}% | ${(r.shadowShare * 100).toFixed(2)}% | ${(r.subjectCoverage * 100).toFixed(1)}% | ${r.hueBins} | ${r.animationDelta == null ? "n/a" : `${(r.animationDelta * 100).toFixed(2)}%`} | ${r.floorsFailed} |`)
  ].join("\n") + "\n";
  fs.writeFileSync(outMd, md);
  console.log(`Wrote ${outJson} and ${outMd}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) runCli();
