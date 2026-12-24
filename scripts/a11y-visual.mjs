// Stage 68 — accessibility visual proof artifacts:
//  * mobile 390x844 screenshots of home + 8 modes in en/fa (weak/Lite profile, deterministic)
//  * deuteranopia + protanopia simulation PNGs from CI home screenshots (real pixel matrix)
//  * report JSON with non-blank / color richness checks (uploaded as CI artifact a11y-visual)
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { PNG } from "pngjs";

const root = process.cwd();
const distDir = path.join(root, "apps", "studio", "dist");
const outDir = path.resolve(root, process.env.A11Y_VISUAL_OUT || "a11y-visual");
const mobileDir = path.join(outDir, "mobile-390x844");
const cbDir = path.join(outDir, "colorblind-simulation");
const shotsDir = path.resolve(root, process.env.SCREENSHOT_OUT || "screenshots-current");
fs.mkdirSync(mobileDir, { recursive: true });
fs.mkdirSync(cbDir, { recursive: true });

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let filePath = path.join(distDir, urlPath === "/" ? "index.html" : urlPath);
  if (!filePath.startsWith(distDir)) { res.writeHead(403); res.end(); return; }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) filePath = path.join(distDir, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(filePath)] ?? "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});
async function startServer() {
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(4179, "127.0.0.1", resolve); });
}
async function setLang(page, lang) {
  const htmlLang = await page.locator("html").getAttribute("lang");
  if (htmlLang !== lang) { await page.locator('[data-action="lang"]').click(); await page.waitForTimeout(200); }
}
async function goHome(page) {
  const brand = page.locator(".brand");
  if (await brand.count()) await brand.click();
  await page.waitForSelector(".doors", { state: "attached" }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
  await page.waitForTimeout(160);
}
async function openMode(page, mode) {
  await goHome(page);
  if (mode === "builder") {
    await page.evaluate(() => { try { localStorage.removeItem("atomia.builder.autosave.v1"); } catch { /* ignore */ } });
    await page.locator('.door[data-mode="builder"]').click();
    const start = page.locator(".empty-stage .primary");
    if (await start.count()) await start.click();
    await page.locator(".atom-button").first().click();
    await page.locator(".atom-button").first().click();
    await page.waitForTimeout(500);
  } else if (mode === "reactions") {
    await page.locator('.door[data-mode="reactions"]').click();
    const mix = page.locator(".reaction-layout .panel-card .primary").first();
    if (await mix.count()) await mix.click();
    await page.waitForTimeout(550);
  } else {
    await page.locator(`.door[data-mode="${mode}"]`).click();
    await page.waitForTimeout(520);
  }
}

const DEUTERANOPIA = [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]];
const PROTANOPIA = [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]];
function simulateColorBlindness(png, matrix) {
  const out = new PNG({ width: png.width, height: png.height });
  for (let i = 0; i < png.data.length; i += 4) {
    const r = png.data[i], g = png.data[i + 1], b = png.data[i + 2];
    out.data[i] = Math.max(0, Math.min(255, Math.round(matrix[0][0] * r + matrix[0][1] * g + matrix[0][2] * b)));
    out.data[i + 1] = Math.max(0, Math.min(255, Math.round(matrix[1][0] * r + matrix[1][1] * g + matrix[1][2] * b)));
    out.data[i + 2] = Math.max(0, Math.min(255, Math.round(matrix[2][0] * r + matrix[2][1] * g + matrix[2][2] * b)));
    out.data[i + 3] = png.data[i + 3];
  }
  return out;
}
function distinctBuckets(png) {
  const set = new Set();
  for (let i = 0; i < png.data.length; i += 16) {
    const r = png.data[i] >> 3, g = png.data[i + 1] >> 3, b = png.data[i + 2] >> 3;
    set.add((r << 10) | (g << 5) | b);
  }
  return set.size;
}

const report = { generatedAt: new Date().toISOString(), viewport: "390x844", quality: "low", mobile: {}, colorBlind: {} };
const MODES = ["home", "builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery"];

try {
  await startServer();
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: "no-preference", colorScheme: "dark" });
  await context.addInitScript(() => { try { localStorage.setItem("atomia.quality", "low"); localStorage.setItem("atomia.batterySaver", "on"); window.__ATOMIA_DETERMINISTIC__ = true; } catch { /* ignore */ } document.addEventListener("DOMContentLoaded", () => { document.documentElement.dataset.screenshot = "1"; }); });
  const page = await context.newPage();
  for (const lang of ["en", "fa"]) {
    await page.goto("http://127.0.0.1:4179/", { waitUntil: "networkidle" });
    await page.waitForSelector(".doors", { state: "attached" }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
    await setLang(page, lang);
    for (const mode of MODES) {
      if (mode === "home") { await goHome(page); await page.waitForTimeout(480); }
      else await openMode(page, mode);
      const name = `${mode}-${lang}-390.png`;
      const file = path.join(mobileDir, name);
      await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 0); });
      await page.waitForTimeout(100);
      await page.screenshot({ path: file, fullPage: false });
      const bytes = fs.statSync(file).size;
      if (bytes < 2000) throw new Error(`Mobile screenshot ${name} looks blank (${bytes} bytes)`);
      const png = PNG.sync.read(fs.readFileSync(file));
      const colors = distinctBuckets(png);
      if (colors < 18) throw new Error(`Mobile screenshot ${name} has too few colors (${colors})`);
      report.mobile[name] = { bytes, distinctColors: colors, width: png.width, height: png.height };
      console.log("Mobile", name, bytes, "colors", colors);
    }
  }
  await context.close();
  await browser.close();

  // Color-blind simulation on the CI home captures (1280x800).
  for (const [name, matrix] of [["deuteranopia", DEUTERANOPIA], ["protanopia", PROTANOPIA]]) {
    for (const shot of ["home-en.png", "home-fa.png"]) {
      const sourcePath = path.join(shotsDir, shot);
      if (!fs.existsSync(sourcePath)) continue;
      const source = PNG.sync.read(fs.readFileSync(sourcePath));
      const simulated = simulateColorBlindness(source, matrix);
      const outputName = `${name}-${shot}`;
      const outputPath = path.join(cbDir, outputName);
      fs.writeFileSync(outputPath, PNG.sync.write(simulated));
      const colors = distinctBuckets(simulated);
      if (colors < 30) throw new Error(`Color-blind simulation ${outputName} too flat (${colors} colors)`);
      report.colorBlind[outputName] = { source: shot, matrix: name, distinctColors: colors, bytes: fs.statSync(outputPath).size };
      console.log("Color-blind", outputName, "colors", colors);
    }
  }
  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
  console.log("A11y visual artifacts PASS", Object.keys(report.mobile).length, "mobile +", Object.keys(report.colorBlind).length, "color-blind images");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  try { server.close(); } catch { /* ignore */ }
  process.exit(process.exitCode ?? 0);
}
