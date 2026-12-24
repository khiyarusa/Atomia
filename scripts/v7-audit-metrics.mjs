#!/usr/bin/env node
// Stage 70 — Atomia v7 audit metrics (plan §5.2 metric set).
// Report-only in stage 70; stage 75 locks thresholds. Computes metrics on the
// provided screenshot directory (optionally using a manifest for canvas regions)
// and writes JSON + Markdown. No hand-made numbers: everything is measured.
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
  const colors = new Map();
  const lumHist = new Array(32).fill(0);
  const hueHist = new Array(12).fill(0);
  let n = 0, lumSum = 0, lumSq = 0, sat = 0, hi = 0, sh = 0, edges = 0, edgePairs = 0;
  let minX = x1, minY = y1, maxX = x0, maxY = y0;
  let borderR = 0, borderG = 0, borderB = 0, borderN = 0;
  const borderPixels = [];
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * 4;
      const R = data[i], G = data[i + 1], B = data[i + 2];
      const l = lum(R, G, B);
      const l256 = Math.max(0, Math.min(255, l));
      lumHist[Math.min(31, Math.floor((l256 / 256) * 32))]++;
      const [h, s] = rgbToHsv(R, G, B);
      if (s > 0.25) { sat++; hueHist[Math.min(11, Math.floor(h / 30))]++; }
      if (l > 0.92 * 255) hi++;
      if (l < 0.08 * 255) sh++;
      const key = ((R >> 3) << 10) | ((G >> 3) << 5) | (B >> 3);
      colors.set(key, (colors.get(key) ?? 0) + 1);
      if (x > x0 && y > y0) {
        const left = lum(data[i - 4], data[i - 3], data[i - 2]);
        const up = lum(data[i - width * 4], data[i - width * 4 + 1], data[i - width * 4 + 2]);
        // Sobel-like gradient magnitude approximation
        const gx = Math.abs(l - left), gy = Math.abs(l - up);
        edgePairs++;
        if (Math.sqrt(gx * gx + gy * gy) > 24) edges++;
      }
      n++; lumSum += l; lumSq += l * l;
      if (x === x0 || y === y0 || x === x1 - 1 || y === y1 - 1) {
        borderR += R; borderG += G; borderB += B; borderN++;
        if (borderPixels.length < 2048) borderPixels.push([R, G, B]);
      }
    }
  }
  // Subject coverage: pixels differing from mean border colour by > 24 (approx non-background bbox).
  const bR = borderN ? borderR / borderN : 0, bG = borderN ? borderG / borderN : 0, bB = borderN ? borderB / borderN : 0;
  const boxTotal = (x1 - x0) * (y1 - y0);
  let subject = 0;
  const step = Math.max(1, Math.floor(Math.min(x1 - x0, y1 - y0) / 160));
  let sampleN = 0;
  for (let y = y0; y < y1; y += step) {
    for (let x = x0; x < x1; x += step) {
      const i = (y * width + x) * 4;
      const d = Math.abs(data[i] - bR) + Math.abs(data[i + 1] - bG) + Math.abs(data[i + 2] - bB);
      sampleN++;
      if (d > 72) { subject++; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    }
  }
  let entropy = 0;
  for (const c of lumHist) { if (c > 0) { const p = c / n; entropy -= p * Math.log2(p); } }
  const mean = n ? lumSum / n : 0;
  const variance = n ? Math.max(0, lumSq / n - mean * mean) : 0;
  let largest = 0;
  for (const c of colors.values()) if (c > largest) largest = c;
  const hueBins = hueHist.filter((c) => n > 0 && c / n > 0.01).length;
  const subjectCoverage = sampleN ? subject / sampleN : 0;
  const subjectBboxShare = (maxX >= minX && maxY >= minY) ? ((maxX - minX + 1) * (maxY - minY + 1)) / boxTotal : 0;
  return {
    width, height,
    uniqueColors: colors.size,
    entropy: Math.round(entropy * 100) / 100,
    luminanceMean: Math.round(mean * 10) / 10,
    luminanceStdDev: Math.round(Math.sqrt(variance) * 10) / 10,
    edgeDensity: Math.round((edgePairs ? edges / edgePairs : 0) * 10000) / 10000,
    saturatedShare: Math.round(sat / n * 10000) / 10000,
    largestFlatShare: Math.round(largest / n * 10000) / 10000,
    highlightShare: Math.round(hi / n * 10000) / 10000,
    shadowShare: Math.round(sh / n * 10000) / 10000,
    subjectCoverage: Math.round(subjectCoverage * 10000) / 10000,
    subjectBboxShare: Math.round(subjectBboxShare * 10000) / 10000,
    hueBins,
    borderColors: new Set((borderN ? [((Math.round(bR) >> 3) << 10) | ((Math.round(bG) >> 3) << 5) | (Math.round(bB) >> 3)] : [])).size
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

export function phash(png, size = 8) {
  // Grayscale average hash on downsampled grid (64-bit).
  const { width, height, data } = png;
  const cells = [];
  let sum = 0;
  for (let cy = 0; cy < size; cy++) {
    for (let cx = 0; cx < size; cx++) {
      let v = 0, c = 0;
      const sx = Math.floor((cx / size) * width), ex = Math.max(sx + 1, Math.floor(((cx + 1) / size) * width));
      const sy = Math.floor((cy / size) * height), ey = Math.max(sy + 1, Math.floor(((cy + 1) / size) * height));
      for (let y = sy; y < ey; y += Math.max(1, Math.floor((ey - sy) / 4))) {
        for (let x = sx; x < ex; x += Math.max(1, Math.floor((ex - sx) / 4))) {
          const i = (y * width + x) * 4;
          v += lum(data[i], data[i + 1], data[i + 2]); c++;
        }
      }
      const avg = c ? v / c : 0;
      cells.push(avg); sum += avg;
    }
  }
  const mean = sum / cells.length;
  let hash = "";
  for (const v of cells) hash += v >= mean ? "1" : "0";
  return hash;
}
export function hamming(a, b) { let d = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) d++; return d; }

export function evaluateFloors(m, delta) {
  const f = V7_METRIC_FLOORS;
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
    const m = analyzeAuditPng(png, region);
    let delta = null;
    if (entry?.motion) {
      const mp = path.resolve(dir, entry.motion);
      if (fs.existsSync(mp)) {
        const mpng = PNG.sync.read(fs.readFileSync(mp));
        delta = Math.round(frameDelta(png, mpng, region) * 10000) / 10000;
      }
    }
    const fails = evaluateFloors(m, delta);
    hashes[file] = phash(png);
    rows.push({ file, region: region ?? "full-image", ...m, animationDelta: delta, floorsFailed: fails.length, fails });
    console.log(`${fails.length === 0 ? "PASS" : "FAIL"} ${file} colors=${m.uniqueColors} entropy=${m.entropy} std=${m.luminanceStdDev} edge=${m.edgeDensity} sat=${m.saturatedShare} flat=${m.largestFlatShare} hi=${m.highlightShare} sh=${m.shadowShare} subj=${m.subjectCoverage} hues=${m.hueBins} delta=${delta ?? "n/a"} fails=${fails.length}`);
  }
  // Cross-scene diversity: pairwise hash distance between canonical hero scenes (dark, en).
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
    "# Atomia v7 — audit pixel metrics (plan §5.2, report-only in stage 70)",
    "",
    `Generated: ${summary.generatedAt}`,
    `Directory: ${summary.dir} · manifest: ${summary.manifestUsed ? "yes (canvas regions + motion frames)" : "no (full-image metrics)"}`,
    `Rows: ${summary.total} · pass all floors: ${summary.passingFloors} · fail at least one floor: ${summary.failingFloors}`,
    `Cross-scene diversity (hash hamming, hero scenes): min ${summary.crossSceneDiversity.minPairHamming}/64 (${summary.crossSceneDiversity.minPair || "n/a"}) floor ≥12`,
    "",
    "| Shot | Region | Colors ≥800 | Entropy ≥5.5 | LumStd ≥28 | Edges ≥2.5% | Sat ≥8% | MaxFlat ≤45% | Hi 0.1–12% | Sh 0.1–12% | Subj 20–85% | Hues ≥6 | Anim 0.5–40% | Floors failed |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...rows.map((r) => `| ${r.file} | ${typeof r.region === "string" ? r.region : `${r.region.w}x${r.region.h}`} | ${r.uniqueColors} | ${r.entropy} | ${r.luminanceStdDev} | ${(r.edgeDensity * 100).toFixed(2)}% | ${(r.saturatedShare * 100).toFixed(1)}% | ${(r.largestFlatShare * 100).toFixed(1)}% | ${(r.highlightShare * 100).toFixed(2)}% | ${(r.shadowShare * 100).toFixed(2)}% | ${(r.subjectCoverage * 100).toFixed(1)}% | ${r.hueBins} | ${r.animationDelta == null ? "n/a" : `${(r.animationDelta * 100).toFixed(2)}%`} | ${r.floorsFailed} |`)
  ].join("\n") + "\n";
  fs.writeFileSync(outMd, md);
  console.log(`Wrote ${outJson} and ${outMd}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) runCli();
