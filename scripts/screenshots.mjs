import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
const root = process.cwd();
const distDir = path.join(root, "apps", "studio", "dist");
const outDir = path.resolve(root, process.env.SCREENSHOT_OUT || path.join("docs", "screenshots"));
const motionDir = path.resolve(root, process.env.MOTION_OUT || path.join("screenshots-motion"));
const manifestPath = path.resolve(root, process.env.SCREENSHOT_MANIFEST || path.join(outDir, "manifest.json"));
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(motionDir, { recursive: true });
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let filePath = path.join(distDir, urlPath === "/" ? "index.html" : urlPath);
  if (!filePath.startsWith(distDir)) { res.writeHead(403); res.end(); return; }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) filePath = path.join(distDir, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(filePath)] ?? "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});
async function startServer() { await new Promise((resolve, reject) => { server.once("error", reject); server.listen(4173, "127.0.0.1", resolve); }); }
const manifest = { generatedAt: new Date().toISOString(), viewport: { width: 1280, height: 800 }, shots: {} };
async function boxFor(page, selector) {
  if (!selector) return null;
  try {
    const locator = page.locator(selector).first();
    if (await locator.count() === 0) return null;
    const box = await locator.boundingBox();
    if (!box || box.width < 8 || box.height < 8) return null;
    return { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.width), h: Math.round(box.height) };
  } catch { return null; }
}
async function shot(page, name, options = {}) {
  await page.waitForTimeout(options.settle ?? 500);
  await page.evaluate(() => { document.documentElement.dataset.screenshot = "1"; document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 0); });
  await page.waitForTimeout(80);
  const file = path.join(outDir, name);
  const scene = await boxFor(page, options.sceneSelector);
  await page.screenshot({ path: file, fullPage: false });
  const size = fs.statSync(file).size;
  if (size < 4000) throw new Error(`Screenshot ${name} looks blank (${size} bytes)`);
  let motion = null;
  if (options.motion) {
    await page.waitForTimeout(500);
    motion = path.join(motionDir, name);
    await page.screenshot({ path: motion, fullPage: false });
  }
  manifest.shots[name] = { file: name, scene, motion: motion ? path.relative(outDir, motion).replaceAll("\\", "/") : null, selector: options.sceneSelector ?? null };
  console.log("Captured", name, size, scene ? `scene=${scene.w}x${scene.h}` : "", motion ? "motion=yes" : "");
}
async function goHome(page) {
  const brand = page.locator(".brand");
  if (await brand.count()) await brand.click();
  await page.waitForSelector(".doors");
  await page.waitForTimeout(200);
}
async function setLang(page, lang) {
  const htmlLang = await page.locator("html").getAttribute("lang");
  if (htmlLang !== lang) { await page.locator('[data-action="lang"]').click(); await page.waitForTimeout(250); }
}
async function setTheme(page, theme) {
  const current = await page.locator("html").getAttribute("data-theme");
  if (current !== theme) { await page.locator('[data-action="theme"]').click(); await page.waitForTimeout(300); }
}
async function openMode(page, mode) {
  await goHome(page);
  if (mode === "builder") {
    // Autosave restores previous work for real users; screenshots want a fresh empty stage.
    await page.evaluate(() => { try { localStorage.removeItem("atomia.builder.autosave.v1"); } catch { /* ignore */ } });
  }
  if (["builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery"].includes(mode)) {
    await page.locator(`.door[data-mode="${mode}"]`).click();
  } else {
    await page.locator('[data-action="settings"]').click();
    await page.locator(`.settings-dialog [data-mode="${mode}"]`).click();
  }
  await page.waitForTimeout(700);
}
async function waitScene(page, root, timeout = 15000) {
  if (await page.locator(root).count() === 0) return false;
  await page.waitForSelector(`${root} canvas`, { timeout }).catch(() => undefined);
  return true;
}
async function buildWater(page) {
  await openMode(page, "builder");
  // v7 hero capture: load the rich ethanol template (9 atoms, 3 elements, 8 bonds) so the
  // builder screenshot shows a real detailed molecule with labels and shells.
  const ethanol = page.locator(".template-row .chip", { hasText: "C2H6O" }).first();
  if (await ethanol.count()) {
    await ethanol.click();
    await page.waitForSelector(".stage-panel .molecule-canvas canvas", { timeout: 15000 });
    await page.waitForTimeout(900);
    return;
  }
  await page.locator(".empty-stage .primary").click();
  await page.locator(".atom-button").first().click();
  await page.locator(".keyboard-connect select").selectOption("0");
  await page.locator(".atom-button").first().click();
  await page.locator(".keyboard-connect select").selectOption("0");
  await page.waitForSelector(".stage-panel .molecule-canvas canvas", { timeout: 15000 });
  await page.waitForTimeout(900);
}
async function openShowcase(page) {
  await openMode(page, "gallery");
  await page.locator('[role="tab"]').nth(1).click();
  await waitScene(page, ".gallery-featured", 20000);
  await page.waitForTimeout(900);
}
async function tierShots(page, lang) {
  for (const tier of ["low", "medium", "high", "ultra"]) {
    await page.evaluate((value) => localStorage.setItem("atomia.quality", value), tier);
    await page.goto(`http://127.0.0.1:4173/?quality=${tier}`, { waitUntil: "networkidle" });
    await page.waitForSelector(".doors");
    await page.waitForTimeout(500);
    await page.locator('.door[data-mode="gallery"]').click();
    await page.locator('[role="tab"]').nth(1).click();
    await waitScene(page, ".gallery-featured", 20000);
    await page.waitForTimeout(750);
    await page.locator(".gallery-card .chip").nth(1).click();
    await waitScene(page, ".stage-panel .molecule-canvas");
    await page.waitForTimeout(1000);
    await shot(page, `builder-tier-${tier}-${lang}.png`, { sceneSelector: ".stage-panel .molecule-canvas canvas", motion: true });
    await goHome(page);
    await waitScene(page, ".home-hero-molecule", 20000);
    await page.waitForTimeout(600);
    await shot(page, `home-tier-${tier}-${lang}.png`, { sceneSelector: ".home-hero-molecule canvas", motion: true });
  }
  await page.evaluate(() => localStorage.removeItem("atomia.quality"));
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForSelector(".doors");
  await setLang(page, "en");
}
try {
  await startServer();
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "no-preference", colorScheme: "dark" });
  // Deterministic UI captures: fix the auto quality probe to Balanced unless a tier shot overrides it.
  await context.addInitScript(() => { try { if (!localStorage.getItem("atomia.quality")) localStorage.setItem("atomia.quality", "medium"); window.__ATOMIA_DETERMINISTIC__ = true; document.addEventListener("DOMContentLoaded", () => { document.documentElement.dataset.screenshot = "1"; }); } catch { /* ignore */ } });
  const page = await context.newPage();
  const modes = [
    ["home", null], ["builder", "builder"], ["reactions", "reactions"], ["periodic", "periodic"],
    ["states", "states"], ["sandbox", "sandbox"], ["quests", "quests"], ["quiz", "quiz"],
    ["gallery", "gallery"], ["design", "design"], ["about", "about"]
  ];
  for (const lang of ["en", "fa"]) {
    for (const theme of ["dark", "light"]) {
      await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
      await page.waitForSelector(".doors");
      await setLang(page, lang);
      await setTheme(page, theme);
      const suffix = theme === "dark" ? "" : "-light";
      for (const [name, mode] of modes) {
        let sceneSelector = null;
        if (mode === null) {
          await goHome(page);
          if (await waitScene(page, ".home-hero-molecule")) sceneSelector = ".home-hero-molecule canvas";
          await page.waitForTimeout(700);
        } else if (mode === "builder") {
          await buildWater(page);
          sceneSelector = ".stage-panel .molecule-canvas canvas";
        } else if (mode === "reactions") {
          await openMode(page, "reactions");
          await waitScene(page, ".reaction-3d-scene");
          await page.locator(".reaction-layout .panel-card .primary").first().click();
          await page.waitForTimeout(700);
          if (await page.locator(".reaction-3d-scene").count()) sceneSelector = ".reaction-3d-scene canvas";
        } else if (mode === "periodic") {
          await openMode(page, "periodic");
          if (await waitScene(page, ".periodic-spotlight")) sceneSelector = ".periodic-spotlight canvas";
          await page.waitForTimeout(600);
        } else if (mode === "quests") {
          await openMode(page, "quests");
          if (await waitScene(page, ".quest-target")) sceneSelector = ".quest-target canvas";
          await page.waitForTimeout(600);
        } else if (mode === "quiz") {
          await openMode(page, "quiz");
          if (await waitScene(page, ".quiz-3d")) sceneSelector = ".quiz-3d canvas";
          await page.waitForTimeout(600);
        } else if (mode === "states") {
          await openMode(page, "states");
          if (await waitScene(page, ".chamber-3d")) sceneSelector = ".chamber-3d canvas";
          await page.waitForTimeout(600);
        } else if (mode === "sandbox") {
          await openMode(page, "sandbox");
          if (await waitScene(page, ".sandbox-stage")) sceneSelector = ".sandbox-stage canvas";
          await page.waitForTimeout(700);
        } else if (mode === "gallery") {
          await openShowcase(page);
          sceneSelector = ".gallery-featured canvas";
        } else {
          await openMode(page, mode);
        }
        await shot(page, `${name}-${lang}${suffix}.png`, { sceneSelector, motion: Boolean(sceneSelector) });
      }
    }
    await setTheme(page, "dark");
    await tierShots(page, lang);
  }
  // Additional periodic detail view + More menu open state
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await openMode(page, "periodic");
  await page.waitForTimeout(400);
  await page.locator('.element-tile[data-z="8"]').first().click();
  await waitScene(page, ".atom-3d");
  await page.waitForTimeout(700);
  await shot(page, "periodic-detail-en.png", { sceneSelector: ".atom-3d canvas", motion: true });
  await goHome(page);
  await page.locator('[data-action="settings"]').click();
  await page.waitForTimeout(300);
  await shot(page, "more-menu-en.png");
  await browser.close();
} catch (error) { console.error(error); process.exitCode = 1; } finally {
  try { fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2)); } catch { /* ignore */ }
  try { server.close(); } catch { /* ignore */ }
  process.exit(process.exitCode ?? 0);
}
