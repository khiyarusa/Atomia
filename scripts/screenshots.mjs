import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
const root = process.cwd();
const distDir = path.join(root, "apps", "studio", "dist");
const outDir = path.resolve(root, process.env.SCREENSHOT_OUT || path.join("docs", "screenshots"));
fs.mkdirSync(outDir, { recursive: true });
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
async function shot(page, name) {
  await page.waitForTimeout(500);
  const file = path.join(outDir, name);
  await page.screenshot({ path: file, fullPage: false });
  const size = fs.statSync(file).size;
  if (size < 4000) throw new Error(`Screenshot ${name} looks blank (${size} bytes)`);
  console.log("Captured", name, size);
}
async function goHome(page) {
  const brand = page.locator(".brand");
  if (await brand.count()) await brand.click();
  await page.waitForSelector(".doors");
  await page.waitForTimeout(150);
}
async function setLang(page, lang) {
  const htmlLang = await page.locator("html").getAttribute("lang");
  if (htmlLang !== lang) { await page.locator('[data-action="lang"]').click(); await page.waitForTimeout(250); }
}
async function setTheme(page, theme) {
  const current = await page.locator("html").getAttribute("data-theme");
  if (current !== theme) { await page.locator('[data-action="theme"]').click(); await page.waitForTimeout(250); }
}
async function openMode(page, mode) {
  await goHome(page);
  if (mode === "builder") {
    // Autosave restores previous work for real users; screenshots want a fresh empty stage.
    await page.evaluate(() => { try { localStorage.removeItem("atomia.builder.autosave.v1"); } catch { /* ignore */ } });
  }
  if (["builder", "reactions", "periodic"].includes(mode)) {
    await page.locator(`.door[data-mode="${mode}"]`).click();
  } else {
    await page.locator(".more-menu summary").click();
    await page.locator(`.more-item[data-mode="${mode}"]`).click();
  }
  await page.waitForTimeout(700);
}
async function tierShots(page, lang) {
  for (const tier of ["low", "medium", "high", "ultra"]) {
    await page.evaluate((value) => localStorage.setItem("atomia.quality", value), tier);
    await page.goto(`http://127.0.0.1:4173/?quality=${tier}`, { waitUntil: "networkidle" });
    await page.waitForSelector(".doors");
    await page.locator(".more-menu summary").click();
    await page.locator('.more-item[data-mode="gallery"]').click();
    await page.locator('[role="tab"]').nth(1).click();
    await page.locator(".gallery-card .chip").first().click();
    await page.waitForSelector(".molecule-canvas canvas");
    await page.waitForTimeout(900);
    await shot(page, `builder-tier-${tier}-${lang}.png`);
  }
  await page.evaluate(() => localStorage.removeItem("atomia.quality"));
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForSelector(".doors");
  await setLang(page, "en");
}
try {
  await startServer();
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", colorScheme: "dark" });
  // Deterministic UI captures: fix the auto quality probe to Balanced unless a tier shot overrides it.
  await context.addInitScript(() => { try { if (!localStorage.getItem("atomia.quality")) localStorage.setItem("atomia.quality", "medium"); } catch { /* ignore */ } });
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
        if (mode === null) { await goHome(page); }
        else if (mode === "builder") {
          await openMode(page, "builder");
          await page.locator(".primary", { hasText: lang === "en" ? "Start with Oxygen" : "شروع با اکسیژن" }).click();
          await page.waitForSelector(".molecule-canvas canvas");
          await page.waitForTimeout(1100);
        } else if (mode === "periodic") {
          await openMode(page, "periodic");
        } else if (mode === "sandbox") {
          await openMode(page, "sandbox");
          await page.waitForSelector(".sandbox-canvas");
        } else {
          await openMode(page, mode);
        }
        await shot(page, `${name}-${lang}${suffix}.png`);
      }
    }
    await setTheme(page, "dark");
    await tierShots(page, lang);
  }
  // Additional periodic detail view + More menu open state
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await openMode(page, "periodic");
  await page.locator(".element-tile").first().click();
  await page.waitForTimeout(400);
  await shot(page, "periodic-detail-en.png");
  await goHome(page);
  await page.locator(".more-menu summary").click();
  await page.waitForTimeout(250);
  await shot(page, "more-menu-en.png");
  await browser.close();
} catch (error) { console.error(error); process.exitCode = 1; } finally { try { server.close(); } catch { /* ignore */ } process.exit(process.exitCode ?? 0); }
