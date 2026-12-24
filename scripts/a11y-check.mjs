#!/usr/bin/env node
// Stage 37 — automated accessibility checks (names, labels, landmarks, headings, RTL, duplicates)
// across every mode in fa/en and light/dark. Equivalent practical checks to axe-core without a new dependency.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const distDir = path.join(root, "apps", "studio", "dist");
const PORT = 4176;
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
const MODES = [
  ["home", null], ["builder", "builder"], ["reactions", "reactions"], ["periodic", "periodic"],
  ["states", "states"], ["sandbox", "sandbox"], ["quests", "quests"], ["quiz", "quiz"],
  ["gallery", "gallery"], ["design", "design"], ["about", "about"]
];
const MAIN_CLASS = { builder: "builder", reactions: "reactions", periodic: "explorer", states: "states", sandbox: "states", quests: "quests", quiz: "quiz", gallery: "gallery", design: "design-page", about: "about" };

async function openMode(page, mode) {
  await page.locator(".brand").click();
  await page.waitForSelector(".doors", { state: "attached" }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
  if (!mode) return;
  if (["builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery"].includes(mode)) await page.locator(`.door[data-mode="${mode}"]`).click();
  else { await page.locator('[data-action="settings"]').click(); await page.locator(`.settings-dialog [data-mode="${mode}"]`).click(); }
  await page.waitForSelector(`main.${MAIN_CLASS[mode]}`);
  if (mode === "builder") await page.locator(".empty-stage .primary").click().catch(() => undefined);
  await page.waitForTimeout(120);
}

async function inspect(page) {
  return page.evaluate(() => {
    const issues = [];
    const visible = (el) => {
      const closedDetails = el.closest("details:not([open])");
      if (closedDetails && !el.closest("summary")) return false;
      if (typeof el.checkVisibility === "function" && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };
    if (!document.querySelector("main")) issues.push("missing <main> landmark");
    const h1s = Array.from(document.querySelectorAll("h1")).filter(visible);
    if (h1s.length !== 1) issues.push(`expected one h1, found ${h1s.length}`);
    const skip = document.querySelector(".skip-link");
    if (!skip || skip.getAttribute("href") !== "#main-content") issues.push("missing skip link to #main-content");
    if (!document.getElementById("main-content")) issues.push("missing #main-content target");
    const ids = new Map();
    for (const el of document.querySelectorAll("[id]")) ids.set(el.id, (ids.get(el.id) ?? 0) + 1);
    for (const [id, count] of ids) if (count > 1) issues.push(`duplicate id: ${id}`);
    let controls = 0;
    const controlsList = document.querySelectorAll("button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab]");
    for (const el of controlsList) {
      if (!visible(el)) continue;
      controls++;
      const labelledBy = el.getAttribute("aria-labelledby");
      const labelText = labelledBy ? labelledBy.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim() : "";
      const labels = el.labels ? Array.from(el.labels).map((label) => label.textContent ?? "").join(" ").trim() : "";
      const name = (el.getAttribute("aria-label") ?? "").trim() || (el.getAttribute("title") ?? "").trim() || labelText || labels || (el.innerText ?? "").trim() || (el.getAttribute("alt") ?? "").trim();
      if (!name) issues.push(`unnamed control: ${el.outerHTML.slice(0, 140)}`);
      if (el.matches("input:not([type=hidden]), select, textarea")) {
        const hasLabel = Boolean(el.getAttribute("aria-label") || labelledBy || (el.labels && el.labels.length > 0) || (el.getAttribute("title") ?? "").trim());
        if (!hasLabel) issues.push(`unlabeled field: ${el.outerHTML.slice(0, 140)}`);
      }
      if (!el.disabled) {
        let target = el.getBoundingClientRect();
        if (el.matches('input[type="checkbox"], input[type="radio"]') && el.closest("label")) target = el.closest("label").getBoundingClientRect();
        if (target.width < 43.5 || target.height < 43.5) {
          issues.push(`touch target ${Math.round(target.width)}x${Math.round(target.height)}: ${el.outerHTML.slice(0, 100)}`);
        }
      }
    }
    for (const el of document.querySelectorAll(".formula-line, .equation, .flashcard-front")) {
      if (visible(el) && getComputedStyle(el).direction !== "ltr") issues.push(`chemical formula not LTR: ${el.className}`);
    }
    for (const img of document.querySelectorAll("img")) {
      if (!img.hasAttribute("alt")) issues.push("img without alt attribute");
    }
    const liveRegions = document.querySelectorAll('[aria-live="polite"], [aria-live="assertive"], [role="status"], [role="alert"]');
    if (liveRegions.length === 0) issues.push("no live/status region on screen");
    return { issues, controls, title: document.title };
  });
}

try {
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(PORT, "127.0.0.1", resolve); });
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", serviceWorkers: "block", colorScheme: "dark" });
  const page = await context.newPage();
  const failures = [];
  let screens = 0; let controlsChecked = 0;
  for (const lang of ["en", "fa"]) {
    for (const theme of ["dark", "light"]) {
      await page.goto(BASE, { waitUntil: "networkidle" });
      await page.waitForSelector(".doors", { state: "attached" }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
      if ((await page.locator("html").getAttribute("lang")) !== lang) { await page.locator('[data-action="lang"]').click(); await page.waitForTimeout(150); }
      if ((await page.locator("html").getAttribute("data-theme")) !== theme) { await page.locator('[data-action="theme"]').click(); await page.waitForTimeout(150); }
      const html = await page.evaluate(() => ({ lang: document.documentElement.lang, dir: document.documentElement.dir, bodyDir: getComputedStyle(document.body).direction }));
      if (html.lang !== lang) failures.push(`${lang}/${theme}: html lang ${html.lang}`);
      if (html.dir !== (lang === "fa" ? "rtl" : "ltr")) failures.push(`${lang}/${theme}: dir ${html.dir}`);
      if (html.bodyDir !== html.dir) failures.push(`${lang}/${theme}: body direction ${html.bodyDir} != ${html.dir}`);
      // Stage 48 — scalable text: root font-size bump must scale rem body typography.
      const scaledInfo = await page.evaluate(async () => {
        document.documentElement.style.fontSize = "20px";
        // Reduced-motion CSS collapses every transition to 0.01ms, so let that
        // transition settle before reading the scaled body font size.
        await new Promise((resolve) => setTimeout(resolve, 40));
        const size = Number.parseFloat(getComputedStyle(document.body).fontSize);
        const htmlComputed = getComputedStyle(document.documentElement).fontSize;
        const bodyVar = getComputedStyle(document.body).getPropertyValue("--text-md");
        const inline = document.documentElement.style.fontSize;
        document.documentElement.style.fontSize = "";
        return { size, htmlComputed, bodyVar, inline };
      });
      if (!(scaledInfo.size >= 19.5)) failures.push(`${lang}/${theme}: rem text scaling failed (${scaledInfo.size}px; html=${scaledInfo.htmlComputed}; inline=${scaledInfo.inline}; var=${scaledInfo.bodyVar})`);
      // Stage 48 — reduced-motion: animated cards must collapse to ~0 duration.
      const motion = await page.evaluate(() => {
        const el = document.querySelector(".first-run-card") ?? document.querySelector(".door");
        if (!el) return "missing";
        const style = getComputedStyle(el);
        return `${style.animationDuration} ${style.transitionDuration}`;
      });
      if (motion === "missing") failures.push(`${lang}/${theme}: no element to check reduced motion`);
      else {
        const durations = motion.split(/\s+/).map((part) => Number.parseFloat(part) || 0);
        if (durations.some((value) => value > 0.05)) failures.push(`${lang}/${theme}: reduced-motion durations ${motion}`);
      }
      // Keyboard: fresh navigation, first Tab reaches skip link with visible focus ring, Enter reaches main content.
      await page.goto(BASE, { waitUntil: "networkidle" });
      await page.waitForSelector(".doors", { state: "attached" }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.keyboard.press("Tab");
      const focusState = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el) return null;
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return { cls: String(el.className), outlineWidth: Number.parseFloat(style.outlineWidth) || 0, top: rect.top };
      });
      if (!focusState || !focusState.cls.includes("skip-link")) failures.push(`${lang}/${theme}: first Tab focus was ${focusState?.cls}`);
      else if (focusState.outlineWidth < 2) failures.push(`${lang}/${theme}: skip link focus ring missing`);
      await page.keyboard.press("Enter");
      await page.waitForTimeout(80);
      const skipTarget = await page.evaluate(() => ({ hash: location.hash, activeId: document.activeElement?.id ?? "" }));
      if (skipTarget.hash !== "#main-content" && skipTarget.activeId !== "main-content") failures.push(`${lang}/${theme}: skip link did not reach main content`);
      for (const [name, mode] of MODES) {
        await openMode(page, mode);
        const result = await inspect(page);
        screens++; controlsChecked += result.controls;
        for (const issue of result.issues) failures.push(`${lang}/${theme}/${name}: ${issue}`);
      }
      // Periodic element detail card.
      await openMode(page, "periodic");
      await page.locator(".element-tile").first().click();
      await page.waitForSelector(".element-detail");
      const detail = await inspect(page);
      screens++; controlsChecked += detail.controls;
      for (const issue of detail.issues) failures.push(`${lang}/${theme}/periodic-detail: ${issue}`);
      // Stage 48 — color is never the only signal on element tiles (symbol + localized name always present).
      const tileSignal = await page.evaluate(() => {
        const detailsBtn = document.querySelector('.element-detail [data-action="close-element"]');
        if (detailsBtn) detailsBtn.click();
        return true;
      });
      void tileSignal;
      await page.waitForSelector(".periodic-grid");
      const tileIssue = await page.evaluate(() => {
        const tiles = Array.from(document.querySelectorAll(".element-tile"));
        const bad = tiles.filter((tile) => !(tile.querySelector(".tile-symbol")?.textContent ?? "").trim() || !(tile.querySelector(".tile-name")?.textContent ?? "").trim());
        return { bad: bad.length, total: tiles.length };
      });
      if (tileIssue.total < 100 || tileIssue.bad > 0) failures.push(`${lang}/${theme}/periodic: color-only tile signal (${tileIssue.bad}/${tileIssue.total})`);
      // Stage 48 — command palette accessibility screen (hidden until invoked).
      await page.locator('[data-action="palette"]').click();
      await page.waitForSelector(".palette");
      const palette = await inspect(page);
      screens++; controlsChecked += palette.controls;
      for (const issue of palette.issues) failures.push(`${lang}/${theme}/palette: ${issue}`);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(80);
      const paletteClosed = await page.evaluate(() => !document.querySelector(".palette"));
      if (!paletteClosed) failures.push(`${lang}/${theme}/palette: Escape did not close the palette`);
    }
  }
  await browser.close();
  if (failures.length > 0) {
    console.error(`A11y check FAILED with ${failures.length} issue(s):`);
    for (const failure of failures.slice(0, 60)) console.error(" - " + failure);
    process.exitCode = 1;
  } else {
    console.log(`A11y checks PASS across ${screens} screens (fa/en × dark/light + palette + periodic detail), ${controlsChecked} visible controls checked (incl. touch targets, scalable text, reduced motion, keyboard path, LTR formulas, RTL dir).`);
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  try { server.close(); } catch { /* ignore */ }
  process.exit(process.exitCode ?? 0);
}
