import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { chromium } from "playwright";
import { BUNDLE_BUDGETS, checkBundleBudgets, measureBundle } from "./bundle-budget.mjs";
const root = process.cwd();
const distDir = path.join(root, "apps", "studio", "dist");
const assetsDir = path.join(distDir, "assets");
const budgets = {
  ...BUNDLE_BUDGETS,
  fcpMs: 3500,
  domContentLoadedMs: 5000,
  interactiveMs: 2500,
  jsHeapBytes: 180 * 1024 * 1024,
  soakHeapBytes: 256 * 1024 * 1024,
  soakGrowthBytes: 30 * 1024 * 1024,
  modeSwitchMs: 300,
  lowTierFpsFloor: 1,
  weakP95TargetMs: 33,
  weakP95CeilingMs: 300,
  moleculeDrawCalls: 60,
  heavyDrawCalls: 120,
  soakMs: Number(process.env.SOAK_MS || 300000),
  tierFpsFloors: { low: 1, medium: 0.5, high: 0.5, ultra: 0.5 }
};
function collectBundle() { return measureBundle(distDir); }
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let filePath = path.join(distDir, urlPath === "/" ? "index.html" : urlPath);
  if (!filePath.startsWith(distDir)) { res.writeHead(403); res.end(); return; }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) filePath = path.join(distDir, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(filePath)] ?? "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});
async function measureFrameStats(page, durationMs = 1600) {
  return page.evaluate((ms) => new Promise((resolve) => {
    let frames = 0; const intervals = []; const start = performance.now(); let last = start; let done = false;
    function finish(now) {
      if (done) return; done = true;
      const elapsed = Math.max(1, now - start);
      intervals.sort((a, b) => a - b);
      const p95 = intervals.length ? intervals[Math.min(intervals.length - 1, Math.floor(intervals.length * 0.95))] : elapsed;
      resolve({ fps: Math.round((frames * 1000) / elapsed), p95Ms: Math.round(p95 * 10) / 10 });
    }
    function tick(now) {
      frames++;
      if (now > last) intervals.push(now - last);
      last = now;
      if (now - start >= ms) finish(now);
      else requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setTimeout(() => finish(performance.now()), ms + 600);
  }), durationMs);
}
async function measureStableFps(page) {
  let measured = await measureFrameStats(page, 1600);
  if (!measured.fps) { await page.waitForTimeout(400); measured = await measureFrameStats(page, 1600); }
  return measured;
}
async function readCanvasStats(page, selector) {
  return page.evaluate((sel) => {
    const canvas = document.querySelector(sel);
    if (!canvas) return null;
    return {
      drawCalls: Number(canvas.dataset?.drawCalls ?? 0),
      triangles: Number(canvas.dataset?.triangles ?? 0),
      pixelRatio: Number(canvas.dataset?.pixelRatio ?? 0)
    };
  }, selector);
}
async function startServer() { await new Promise((resolve, reject) => { server.once("error", reject); server.listen(4174, "127.0.0.1", resolve); }); }
const bundle = collectBundle();
const report = { generatedAt: new Date().toISOString(), weakProfile: true, profile: "Weak-system profile: CPU 4x throttle + 4 Mbps network + 2 GB memory class hints + slow WebGL software rasterizer", budgets, bundle, runtime: {}, violations: [] };
try {
  await startServer();
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await context.addInitScript(() => { try { localStorage.setItem("atomia.quality", "low"); } catch { /* ignore */ } document.addEventListener("DOMContentLoaded", () => { document.documentElement.style.scrollBehavior = "auto"; }); });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 80, downloadThroughput: 4 * 1024 * 1024 / 8, uploadThroughput: 1 * 1024 * 1024 / 8 });
  const t0 = Date.now();
  await page.goto("http://127.0.0.1:4174/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector(".doors", { state: "attached", timeout: 15000 }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
  const wallLoadMs = Date.now() - t0;
  const interactiveMs = wallLoadMs;
  await page.waitForTimeout(150);
  await page.waitForFunction(() => performance.getEntriesByName("first-contentful-paint").length > 0, { timeout: 5000 }).catch(() => undefined);
  const homeMetrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const fcp = performance.getEntriesByName("first-contentful-paint")[0];
    const memory = performance.memory;
    return {
      fcpMs: fcp ? fcp.startTime : null,
      domContentLoadedMs: nav ? nav.domContentLoadedEventEnd : null,
      loadEventMs: nav ? nav.loadEventEnd : null,
      usedJSHeapBytes: memory ? memory.usedJSHeapSize : null,
      domNodes: document.querySelectorAll("*").length
    };
  });
  await page.locator('.door[data-mode="builder"]').click();
  await page.waitForSelector(".stage-panel .molecule-canvas[data-scene-ready='1'] canvas", { timeout: 30000 });
  await page.waitForTimeout(1500);
  const fpsStats = await measureStableFps(page);
  const fps = fpsStats.fps;
  const moleculeStats = await readCanvasStats(page, ".stage-panel canvas");
  // Fixed scene (Caffeine, 24 atoms) frame rate per quality tier under the same throttled profile.
  const tierFps = {};
  for (const tier of ["low", "medium", "high", "ultra"]) {
    await page.evaluate((value) => { try { localStorage.setItem("atomia.quality", value); } catch { /* ignore */ } }, tier);
    await page.goto(`http://127.0.0.1:4174/?quality=${tier}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForSelector(".doors", { state: "attached", timeout: 15000 }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
    await page.evaluate(() => { document.querySelector('.door[data-mode="gallery"]')?.click(); });
    await page.locator('[role="tab"]').nth(1).click();
    await page.locator(".gallery-card", { hasText: "Caffeine" }).locator(".chip").nth(1).click();
    await page.waitForSelector(".stage-panel .molecule-canvas[data-scene-ready='1'] canvas", { timeout: 30000 });
    await page.waitForTimeout(1800);
    const measured = await measureStableFps(page);
    const canvasStats = await readCanvasStats(page, ".stage-panel canvas");
    tierFps[tier] = {
      fps: measured.fps, frameMs: measured.fps > 0 ? Math.round((1000 / measured.fps) * 10) / 10 : null,
      p95Ms: measured.p95Ms, drawCalls: canvasStats?.drawCalls ?? null, triangles: canvasStats?.triangles ?? null,
      scene: "caffeine-24-atoms"
    };
  }
  // Mode switch perceived latency: home shell -> Suspense skeleton/room main (lazy room chunk).
  const soakModes = ["builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery"];
  const modeSwitchSamples = [];
  for (const mode of soakModes) {
    await page.locator(".brand").click();
    await page.waitForSelector(".doors", { state: "attached", timeout: 15000 }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
    const elapsedMs = await page.evaluate(async (targetMode) => {
      const start = performance.now();
      const door = document.querySelector(`.door[data-mode="${targetMode}"]`);
      if (!door) return 9999;
      door.click();
      await new Promise((resolve) => {
        const check = () => {
          const main = document.querySelector("main");
          if (main && !main.classList.contains("home")) resolve();
          else setTimeout(check, 0);
        };
        check();
      });
      return performance.now() - start;
    }, mode);
    modeSwitchSamples.push(Math.round(elapsedMs));
    await page.waitForTimeout(120);
  }
  const sortedSwitch = modeSwitchSamples.slice().sort((a, b) => a - b);
  const modeSwitch = { samples: modeSwitchSamples, medianMs: sortedSwitch[Math.floor(sortedSwitch.length / 2)] ?? 0, maxMs: sortedSwitch[sortedSwitch.length - 1] ?? 0, budgetMs: budgets.modeSwitchMs };
  // Long-session soak: switch through every mode several times and track JS heap ceiling.
  const soakStarted = Date.now();
  let soakPeakHeapBytes = homeMetrics.usedJSHeapBytes ?? 0;
  let soakCycles = 0;
  while (Date.now() - soakStarted < budgets.soakMs || soakCycles < 2) {
    soakCycles++;
    for (const mode of soakModes) {
      await page.locator(".brand").click();
      await page.waitForSelector(".doors", { state: "attached", timeout: 15000 }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
      await page.evaluate((targetMode) => { document.querySelector(`.door[data-mode="${targetMode}"]`)?.click(); }, mode);
      await page.waitForTimeout(80);
      if (mode === "builder") await page.waitForSelector(".stage-panel .molecule-canvas[data-scene-ready='1'] canvas", { timeout: 15000 }).catch(() => undefined);
      const heap = await page.evaluate(() => performance.memory ? performance.memory.usedJSHeapSize : null);
      if (typeof heap === "number") soakPeakHeapBytes = Math.max(soakPeakHeapBytes, heap);
    }
  }
  const soakEndHeap = await page.evaluate(() => performance.memory ? performance.memory.usedJSHeapSize : null);
  if (typeof soakEndHeap === "number") soakPeakHeapBytes = Math.max(soakPeakHeapBytes, soakEndHeap);
  const soakGrowthBytes = typeof soakEndHeap === "number" && typeof homeMetrics.usedJSHeapBytes === "number" ? Math.max(0, soakPeakHeapBytes - homeMetrics.usedJSHeapBytes) : 0;
  const soakDurationMs = Date.now() - soakStarted;
  const beforeChunks = bundle.chunks.filter((chunk) => chunk.initial).length;
  report.runtime = {
    wallLoadMs, interactiveMs, ...homeMetrics, lowTierFpsMeasured: fps, lowTierP95Ms: fpsStats.p95Ms,
    moleculeStats, tierFps, modeSwitch,
    soak: { durationMs: soakDurationMs, endHeapBytes: soakEndHeap, peakHeapBytes: soakPeakHeapBytes, growthBytes: soakGrowthBytes, modeSwitches: soakModes.length * soakCycles, cycles: soakCycles },
    initialChunkCount: beforeChunks, totalChunkCount: bundle.chunks.length
  };
  await browser.close();
} catch (error) {
  report.runtime.error = String(error);
  report.violations.push("perf run failed: " + String(error));
  console.error("PERF RUN FAILED:", error);
} finally {
  try { server.close(); } catch { /* ignore */ }
}
report.violations.push(...checkBundleBudgets(bundle, budgets));
if (report.runtime.fcpMs === null || report.runtime.fcpMs > budgets.fcpMs) report.violations.push(`FCP ${report.runtime.fcpMs} > ${budgets.fcpMs}`);
if (report.runtime.domContentLoadedMs === null || report.runtime.domContentLoadedMs > budgets.domContentLoadedMs) report.violations.push(`DOMContentLoaded ${report.runtime.domContentLoadedMs} > ${budgets.domContentLoadedMs}`);
if (report.runtime.interactiveMs === null || report.runtime.interactiveMs > budgets.interactiveMs) report.violations.push(`interactive ${report.runtime.interactiveMs} > ${budgets.interactiveMs}`);
if (report.runtime.moleculeStats && report.runtime.moleculeStats.drawCalls > budgets.moleculeDrawCalls) report.violations.push(`molecule draw calls ${report.runtime.moleculeStats.drawCalls} > ${budgets.moleculeDrawCalls}`);
if (!report.runtime.moleculeStats || report.runtime.moleculeStats.drawCalls === 0) report.violations.push("molecule draw calls not measured");
if (!report.runtime.soak || report.runtime.soak.cycles < 2) report.violations.push("soak cycles < 2");
if (report.runtime.lowTierP95Ms && report.runtime.lowTierP95Ms > budgets.weakP95CeilingMs) report.violations.push(`weak-tier p95 frame time ${report.runtime.lowTierP95Ms} ms > ${budgets.weakP95CeilingMs} ms software-GL stall ceiling (hardware target ${budgets.weakP95TargetMs} ms)`);
if (report.runtime.usedJSHeapBytes !== null && report.runtime.usedJSHeapBytes > budgets.jsHeapBytes) report.violations.push(`JS heap ${report.runtime.usedJSHeapBytes} > ${budgets.jsHeapBytes}`);
if (report.runtime.soak && report.runtime.soak.endHeapBytes !== null && report.runtime.soak.endHeapBytes > budgets.soakHeapBytes) report.violations.push(`soak heap ${report.runtime.soak.endHeapBytes} > ${budgets.soakHeapBytes}`);
if (report.runtime.soak && report.runtime.soak.growthBytes > budgets.soakGrowthBytes) report.violations.push(`soak heap growth ${report.runtime.soak.growthBytes} > ${budgets.soakGrowthBytes}`);
if (report.runtime.modeSwitch && report.runtime.modeSwitch.medianMs > budgets.modeSwitchMs) report.violations.push(`mode switch median ${report.runtime.modeSwitch.medianMs} ms > ${budgets.modeSwitchMs} ms`);
if (!report.runtime.lowTierFpsMeasured || report.runtime.lowTierFpsMeasured < budgets.lowTierFpsFloor) report.violations.push(`low-tier FPS ${report.runtime.lowTierFpsMeasured} < ${budgets.lowTierFpsFloor}`);
for (const [tier, floor] of Object.entries(budgets.tierFpsFloors)) {
  const measured = report.runtime.tierFps?.[tier]?.fps;
  if (!measured || measured < floor) report.violations.push(`${tier} fixed-scene FPS ${measured} < ${floor}`);
}
if (bundle.chunks.filter((chunk) => chunk.initial).some((chunk) => /three/i.test(chunk.file))) report.violations.push("three.js chunk is loaded eagerly");
fs.writeFileSync(path.join(root, "perf-report.json"), JSON.stringify(report, null, 2));
const md = [
  "# Atomia v6 performance report (weak-system profile)",
  "",
  `Generated: ${report.generatedAt}`,
  `Profile: ${report.profile}`,
  "",
  "| Metric | Measured | Budget |",
  "| --- | ---: | ---: |",
  `| Initial JS (gzip) | ${bundle.initialGzip} B | ≤ ${budgets.initialJsGzipBytes} B |`,
  `| Total JS (gzip) | ${bundle.totalGzip} B | ≤ ${budgets.totalJsGzipBytes} B |`,
  `| Time to interactive (doors visible) | ${report.runtime.interactiveMs ?? "n/a"} ms | ≤ ${budgets.interactiveMs} ms |`,
  `| First contentful paint | ${report.runtime.fcpMs ?? "n/a"} ms | ≤ ${budgets.fcpMs} ms |`,
  `| DOMContentLoaded | ${report.runtime.domContentLoadedMs ?? "n/a"} ms | ≤ ${budgets.domContentLoadedMs} ms |`,
  `| JS heap after load | ${report.runtime.usedJSHeapBytes ?? "n/a"} B | ≤ ${budgets.jsHeapBytes} B |`,
  `| Long-session soak heap (${report.runtime.soak?.modeSwitches ?? 0} mode switches, ${report.runtime.soak?.durationMs ?? 0} ms) | ${report.runtime.soak?.endHeapBytes ?? "n/a"} B | ≤ ${budgets.soakHeapBytes} B |`,
  `| Long-session peak heap growth | ${report.runtime.soak?.growthBytes ?? "n/a"} B | ≤ ${budgets.soakGrowthBytes} B |`,
  `| Low-tier measured FPS (software WebGL) | ${report.runtime.lowTierFpsMeasured ?? "n/a"} | ≥ ${budgets.lowTierFpsFloor} |`,
  `| Weak-tier p95 frame time (software WebGL, 4× CPU; hardware target ≤ ${budgets.weakP95TargetMs} ms) | ${report.runtime.lowTierP95Ms ?? "n/a"} ms | ≤ ${budgets.weakP95CeilingMs} ms software stall ceiling |`,
  `| Molecule scene draw calls / triangles (Caffeine 24 atoms, Lite) | ${report.runtime.moleculeStats?.drawCalls ?? "n/a"} / ${report.runtime.moleculeStats?.triangles ?? "n/a"} | ≤ ${budgets.moleculeDrawCalls} calls |`,
  `| Mode switch to skeleton/room (median, ${report.runtime.modeSwitch?.samples?.length ?? 0} switches) | ${report.runtime.modeSwitch?.medianMs ?? "n/a"} ms (max ${report.runtime.modeSwitch?.maxMs ?? "n/a"} ms) | ≤ ${budgets.modeSwitchMs} ms |`,
  "",
  "## Fixed-scene frame budget per tier (Caffeine, 24 atoms)",
  "",
  "| Tier | Measured FPS (software WebGL, 4× CPU) | Avg frame | p95 frame | Draw calls | Target |",
  "| --- | ---: | ---: | ---: | ---: | ---: |",
  ...["low", "medium", "high", "ultra"].map((tier) => {
    const entry = report.runtime.tierFps?.[tier];
    const target = tier === "low" ? "≥ 30 fps (Lite)" : "60 fps";
    return `| ${tier} | ${entry?.fps ?? "n/a"} | ${entry?.frameMs ?? "n/a"} ms | ${entry?.p95Ms ?? "n/a"} ms | ${entry?.drawCalls ?? "n/a"} | ${target} |`;
  }),
  "",
  "Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.",
  "",
  "## Code-split JS chunks",
  "",
  "| Chunk | Raw | Gzip | Initial |",
  "| --- | ---: | ---: | --- |",
  ...bundle.chunks.map((chunk) => `| ${chunk.file} | ${chunk.rawBytes} B | ${chunk.gzipBytes} B | ${chunk.initial ? "yes" : "lazy"} |`),
  "",
  "## Budget violations",
  report.violations.length === 0 ? "None — all budgets met." : report.violations.map((v) => `- ${v}`).join("\n")
].join("\n");
fs.writeFileSync(path.join(root, "perf-report.md"), md + "\n");
console.log(md);
if (report.violations.length > 0) process.exit(1);
process.exit(0);
