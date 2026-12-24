// Stage 60 — freeze v6-before baselines on CI:
//  * compact 800x600 screenshots (home + 8 modes, fa/en, dark/light) into V6_BASELINE_OUT
//  * deterministic visible-control inventory per screen (en/fa, dark, 1280x800)
//  * manifest JSON with sizes + sha256 of the committed 1280x800 baselines
// Heavy work lives on GitHub Actions; this script is only invoked there.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import { chromium } from "playwright";

const root = process.cwd();
const distDir = path.join(root, "apps", "studio", "dist");
const outDir = path.resolve(root, process.env.V6_BASELINE_OUT || "v6-before-baselines");
const compactDir = path.join(outDir, "compact-800x600");
const committedDir = path.join(root, "docs", "screenshots");
fs.mkdirSync(compactDir, { recursive: true });

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let filePath = path.join(distDir, urlPath === "/" ? "index.html" : urlPath);
  if (!filePath.startsWith(distDir)) { res.writeHead(403); res.end(); return; }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) filePath = path.join(distDir, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(filePath)] ?? "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});
async function startServer() {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(4174, "127.0.0.1", resolve);
  });
}
async function setLang(page, lang) {
  const htmlLang = await page.locator("html").getAttribute("lang");
  if (htmlLang !== lang) { await page.locator('[data-action="lang"]').click(); await page.waitForTimeout(250); }
}
async function setTheme(page, theme) {
  const current = await page.locator("html").getAttribute("data-theme");
  if (current !== theme) { await page.locator('[data-action="theme"]').click(); await page.waitForTimeout(300); }
}
async function goHome(page) {
  const brand = page.locator(".brand");
  if (await brand.count()) await brand.click();
  await page.waitForSelector(".doors", { state: "attached" }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
  await page.waitForTimeout(180);
}
async function openMode(page, mode) {
  await goHome(page);
  if (mode === "builder") {
    await page.evaluate(() => { try { localStorage.removeItem("atomia.builder.autosave.v1"); } catch { /* ignore */ } });
  }
  if (["builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery"].includes(mode)) {
    await page.locator(`.door[data-mode="${mode}"]`).click();
  } else {
    await page.locator('[data-action="settings"]').click();
    await page.locator(`.settings-dialog [data-mode="${mode}"]`).click();
  }
  await page.waitForTimeout(650);
}
async function buildWater(page) {
  await openMode(page, "builder");
  const start = page.locator(".empty-stage .primary");
  if (await start.count()) await start.click();
  await page.locator(".atom-button").first().click();
  const connect = page.locator(".keyboard-connect select");
  if (await connect.count()) await connect.selectOption("0");
  await page.locator(".atom-button").first().click();
  if (await connect.count()) await connect.selectOption("0");
  await page.waitForSelector(".stage-panel canvas", { timeout: 15000 }).catch(() => undefined);
  await page.waitForTimeout(700);
}
const MODES = ["home", "builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery"];

async function openScreen(page, mode) {
  if (mode === "home") { await goHome(page); await page.waitForTimeout(500); return; }
  if (mode === "builder") { await buildWater(page); return; }
  if (mode === "reactions") {
    await openMode(page, "reactions");
    const mix = page.locator(".reaction-layout .panel-card .primary").first();
    if (await mix.count()) { await mix.click(); await page.waitForTimeout(650); }
    return;
  }
  await openMode(page, mode);
  if (mode === "gallery") {
    const tab = page.locator('[role="tab"]').nth(1);
    if (await tab.count()) { await tab.click(); await page.waitForTimeout(500); }
  }
  await page.waitForTimeout(550);
}

async function countControls() {
  const selector = 'button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="tab"], [role="button"], [role="slider"], [role="checkbox"], [role="switch"], [role="combobox"]';
  const elements = Array.from(document.querySelectorAll(selector));
  const visible = [];
  const seen = new Set();
  for (const el of elements) {
    if (seen.has(el)) continue;
    seen.add(el);
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    if (rect.width < 1 || rect.height < 1) continue;
    if (style.visibility === "hidden" || style.display === "none" || Number(style.opacity) === 0) continue;
    visible.push(el);
  }
  const inFold = visible.filter((el) => {
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  });
  const primary = visible.filter((el) => el.classList.contains("primary"));
  const nonTile = visible.filter((el) => !el.classList.contains("element-tile"));
  const labels = nonTile.slice(0, 40).map((el) => ({
    tag: el.tagName.toLowerCase(),
    primary: el.classList.contains("primary"),
    label: (el.getAttribute("aria-label") || el.textContent || el.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 64)
  }));
  return {
    total: visible.length,
    aboveFold: inFold.length,
    nonTileTotal: nonTile.length,
    nonTileAboveFold: nonTile.filter((el) => { const rect = el.getBoundingClientRect(); return rect.top < window.innerHeight && rect.bottom > 0; }).length,
    primaryCount: primary.length,
    sampleLabels: labels
  };
}

const manifest = {
  stage: "60-v6-before",
  generatedAt: new Date().toISOString(),
  committed1280x800: {},
  compact800x600: {},
  controlInventory: {},
  controlBudgetsV6: {
    homePrimaryChoices: 3,
    homeAboveFoldVisibleControls: 14,
    modePrimaryActions: 1,
    modeAboveFoldNonTileControls: 12,
    modeTotalNonTileControls: 36
  }
};
const sha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

try {
  await startServer();
  if (fs.existsSync(committedDir)) {
    for (const file of fs.readdirSync(committedDir).filter((name) => name.endsWith(".png")).sort()) {
      const full = path.join(committedDir, file);
      manifest.committed1280x800[file] = { bytes: fs.statSync(full).size, sha256: sha256(full) };
    }
  }
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  // 800x600 compact shots (fa/en x dark/light)
  const compactContext = await browser.newContext({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1, reducedMotion: "no-preference", colorScheme: "dark" });
  await compactContext.addInitScript(() => { try { if (!localStorage.getItem("atomia.quality")) localStorage.setItem("atomia.quality", "medium"); window.__ATOMIA_DETERMINISTIC__ = true; } catch { /* ignore */ } });
  const page = await compactContext.newPage();
  for (const lang of ["en", "fa"]) {
    for (const theme of ["dark", "light"]) {
      await page.goto("http://127.0.0.1:4174/", { waitUntil: "networkidle" });
      await page.waitForSelector(".doors", { state: "attached" }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
      await setLang(page, lang);
      await setTheme(page, theme);
      const suffix = theme === "dark" ? "" : "-light";
      for (const mode of MODES) {
        await openScreen(page, mode);
        const name = `${mode}-${lang}${suffix}.png`;
        const file = path.join(compactDir, name);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(120);
        await page.screenshot({ path: file, fullPage: false });
        const bytes = fs.statSync(file).size;
        if (bytes < 2500) throw new Error(`Compact baseline ${name} looks blank (${bytes} bytes)`);
        manifest.compact800x600[name] = { bytes, sha256: sha256(file), viewport: "800x600" };
        console.log("Baseline", name, bytes);
      }
    }
  }
  await compactContext.close();

  // Control inventory at 1280x800, dark theme, en + fa
  const inventoryContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "no-preference", colorScheme: "dark" });
  await inventoryContext.addInitScript(() => { try { if (!localStorage.getItem("atomia.quality")) localStorage.setItem("atomia.quality", "medium"); window.__ATOMIA_DETERMINISTIC__ = true; } catch { /* ignore */ } });
  const invPage = await inventoryContext.newPage();
  for (const lang of ["en", "fa"]) {
    await invPage.goto("http://127.0.0.1:4174/", { waitUntil: "networkidle" });
    await invPage.waitForSelector(".doors", { state: "attached" }); await invPage.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
    await setLang(invPage, lang);
    for (const mode of MODES) {
      await openScreen(invPage, mode);
      const counts = await invPage.evaluate(countControls);
      manifest.controlInventory[`${mode}-${lang}`] = counts;
      console.log("Inventory", `${mode}-${lang}`, `total=${counts.total}`, `aboveFold=${counts.aboveFold}`, `nonTile=${counts.nonTileTotal}`, `primary=${counts.primaryCount}`);
    }
  }
  await inventoryContext.close();
  await browser.close();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  try { fs.writeFileSync(path.join(outDir, "v6-before-manifest.json"), JSON.stringify(manifest, null, 2)); } catch { /* ignore */ }
  try { server.close(); } catch { /* ignore */ }
  process.exit(process.exitCode ?? 0);
}
