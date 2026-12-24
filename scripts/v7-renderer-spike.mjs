#!/usr/bin/env node
// Stage 70 — renderer capability spike: measures live draw calls/triangles/frame
// time on each hero scene's real WebGL canvas (built app, SwiftShader, Balanced
// tier). Writes docs/reports/v7-audit/renderer-spike.json + .md.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const distDir = path.join(root, "apps", "studio", "dist");
const outDir = path.join(root, "docs", "reports", "v7-audit");
const PORT = 4183;
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let filePath = path.join(distDir, urlPath === "/" ? "index.html" : urlPath);
  if (!filePath.startsWith(distDir)) { res.writeHead(403); res.end(); return; }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) filePath = path.join(distDir, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(filePath)] ?? "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});
const BASE = `http://127.0.0.1:${PORT}/`;
const SCENES = [
  ["home", ".home-hero-molecule canvas"],
  ["builder", ".stage-panel .molecule-canvas canvas"],
  ["periodic", ".periodic-spotlight canvas"],
  ["reactions", ".reaction-3d-scene canvas"],
  ["states", ".chamber-3d canvas"],
  ["sandbox", ".sandbox-stage canvas"],
  ["gallery", ".gallery-featured canvas"],
  ["quests", ".quest-target canvas"],
  ["quiz", ".quiz-3d canvas"]
];
async function goHome(page) {
  await page.evaluate(() => document.querySelector(".brand")?.click());
  await page.waitForSelector(".doors", { timeout: 8000 }).catch(() => undefined);
  await page.waitForTimeout(150);
}
async function openMode(page, mode) {
  await goHome(page);
  if (mode === "home") return;
  const door = async (m) => { await page.evaluate((mm) => document.querySelector(`.door[data-mode="${mm}"]`)?.click(), m); await page.waitForTimeout(450); };
  if (mode === "builder") { await page.evaluate(() => { try { localStorage.removeItem("atomia.builder.autosave.v1"); } catch { /* ignore */ } }); await door("builder"); await page.evaluate(() => document.querySelector(".empty-stage .primary")?.click()); await page.waitForTimeout(120); await page.evaluate(() => document.querySelector(".atom-button")?.click()); }
  else if (mode === "reactions") { await door("reactions"); await page.evaluate(() => document.querySelector(".reaction-layout .panel-card .primary")?.click()); }
  else if (mode === "gallery") { await door("gallery"); await page.evaluate(() => document.querySelectorAll('[role="tab"]')[1]?.click()); }
  else if (mode === "periodic-detail") { await door("periodic"); await page.waitForTimeout(250); await page.evaluate(() => document.querySelector(".element-tile")?.click()); }
  else await door(mode);
  await page.waitForTimeout(450);
}
async function measure(page, selector) {
  const sel = selector ?? ".molecule-scene canvas, .molecule-canvas canvas";
  await page.waitForSelector(sel, { timeout: 15000 }).catch(() => undefined);
  await page.waitForTimeout(500);
  return page.evaluate(async (s) => {
    const canvas = document.querySelector(s);
    if (!canvas) return null;
    const frames = [];
    let last = performance.now();
    await new Promise((resolve) => {
      let n = 0;
      function tick(now) { frames.push(now - last); last = now; if (++n < 10) requestAnimationFrame(tick); else resolve(); }
      requestAnimationFrame(tick);
    });
    frames.shift();
    const sorted = [...frames].sort((a, b) => a - b);
    return {
      drawCalls: Number(canvas.dataset.drawCalls ?? 0),
      triangles: Number(canvas.dataset.triangles ?? 0),
      pixelRatio: Number(canvas.dataset.pixelRatio ?? 0),
      canvasCss: { w: Math.round(canvas.getBoundingClientRect().width), h: Math.round(canvas.getBoundingClientRect().height) },
      avgFrameMs: Math.round((frames.reduce((a, b) => a + b, 0) / frames.length) * 10) / 10,
      p95FrameMs: Math.round(sorted[Math.floor(sorted.length * 0.95)] * 10) / 10
    };
  }, sel);
}
const report = { generatedAt: new Date().toISOString(), profile: "Playwright Chromium SwiftShader software WebGL, 1280x800, tier=medium (Balanced), dark, en", scenes: {} };
try {
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(PORT, "127.0.0.1", resolve); });
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference", colorScheme: "dark" });
  await context.addInitScript(() => { try { localStorage.setItem("atomia.quality", "medium"); window.__ATOMIA_DETERMINISTIC__ = true; } catch { /* ignore */ } });
  const page = await context.newPage();
  for (const [name, selector] of SCENES) {
    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".doors", { timeout: 10000 }).catch(() => undefined);
    await openMode(page, name);
    report.scenes[name] = await measure(page, selector);
    console.log(name, JSON.stringify(report.scenes[name]));
  }
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".doors", { timeout: 10000 }).catch(() => undefined);
  await openMode(page, "periodic-detail");
  report.scenes["periodic-detail"] = await measure(page, ".atom-3d canvas");
  console.log("periodic-detail", JSON.stringify(report.scenes["periodic-detail"]));
  await browser.close();
} catch (error) { console.error(error); process.exitCode = 1; } finally { server.close(); }
const rows = Object.entries(report.scenes).filter(([, v]) => v);
const md = [
  "# Atomia v7 — renderer capability / live scene spike (stage 70)",
  "",
  `Generated: ${report.generatedAt}`,
  `Profile: ${report.profile}`,
  "",
  "| Scene | Draw calls | Triangles | Pixel ratio | Canvas CSS | Avg frame | p95 frame |",
  "| --- | ---: | ---: | ---: | --- | ---: | ---: |",
  ...rows.map(([name, v]) => `| ${name} | ${v.drawCalls} | ${v.triangles} | ${v.pixelRatio} | ${v.canvasCss.w}x${v.canvasCss.h} | ${v.avgFrameMs} ms | ${v.p95FrameMs} ms |`),
  "",
  "Software WebGL (SwiftShader) frame times are stall measurements, not hardware fps targets.",
  "",
  "## Capability findings (code + spike)",
  "- Existing: Three.js r169, PBR `MeshPhysicalMaterial` clearcoat atoms (`envMapIntensity` 2.4), `MeshStandardMaterial` bonds/glass/bench, instanced atoms/bonds/orbitals/electrons/rim/charge, PMREM equirect environment generated on canvas, hemisphere + key (soft PCF shadows) + rim + fill lights, ACES tone mapping + sRGB, UnrealBloomPass only on high/ultra in dark lab theme, contact-shadow disc/pedestal, pooled GPU particle `Points` shaders in lab scenes, shared lab backdrop/bench/glassware silhouettes in `scene-env.ts`.",
  "- Missing for v7: nucleus proton/neutron clusters + shell occupancy from element data, generated surface detail (roughness/bump noise) + fresnel shader fallback, DOF/vignette/FXAA, per-scene lens/env tuning, DOM/sprite label collision avoidance, bond order geometry is parallel strands but dative/aromatic distinction is partial, reaction/state scenes have no atom/molecule labels or element symbols, no live scene census hook, no post on lab scenes (bloom only molecule renderer).",
  "- Labels today: single `THREE.Points` shader using a CanvasTexture atlas (size clamped 18–64px), symbols only; fa/en words are HTML UI, not 3D sprite text; no collision avoidance.",
  "- Instancing: atoms/bonds/nuclei-ready instanced meshes; reaction props are individual meshes; states/sandbox instanced particles with caps 220/360; particle pools pooled with tier caps 500/2000/6000.",
  "- Draw-call budget gap: current molecule scene ~25 calls at Caffeine Lite (perf report), v7 plan allows ≤120 High / ≤60 Low."
].join("\n") + "\n";
fs.writeFileSync(path.join(outDir, "renderer-spike.json"), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(outDir, "renderer-spike.md"), md);
console.log("Wrote renderer-spike.json/.md");
process.exit(process.exitCode ?? 0);
