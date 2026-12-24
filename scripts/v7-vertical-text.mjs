#!/usr/bin/env node
// Stage 70 — vertical-letter text bug inventory.
// Inspects DOM geometry for every visible text element across screens × fa/en ×
// 3 viewport sizes × normal/200% root text size, and fails mechanically on
// one-letter-per-line columns (plan §8). Writes JSON + Markdown + screenshots
// of any violation under docs/reports/v7-audit/.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const distDir = path.join(root, "apps", "studio", "dist");
const outDir = path.join(root, "docs", "reports", "v7-audit");
const shotDir = path.join(outDir, "vertical-text");
fs.mkdirSync(shotDir, { recursive: true });
const PORT = 4181;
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
const SCREENS = ["home", "builder", "periodic", "reactions", "about", "settings", "help"];
const SIZES = [["small", 820, 620], ["normal", 1280, 800], ["large", 1600, 1000]];
const SCALES = [100, 200];

async function setLang(page, lang) {
  const cur = await page.locator("html").getAttribute("lang");
  if (cur !== lang) { await page.locator('[data-action="lang"]').click(); await page.waitForTimeout(60); }
}
async function closeDialogs(page) {
  for (let i = 0; i < 3; i++) {
    if (await page.locator('[role="dialog"]').count() === 0) break;
    await page.keyboard.press("Escape");
    await page.waitForTimeout(40);
  }
}
async function goHome(page) {
  await closeDialogs(page);
  const brand = page.locator(".brand");
  if (await brand.count()) await brand.click().catch(() => undefined);
  await page.waitForSelector(".doors", { timeout: 8000 }).catch(() => undefined);
  await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
  await page.waitForTimeout(30);
}
async function openScreen(page, screen) {
  await closeDialogs(page);
  if (screen === "settings" || screen === "help") {
    await goHome(page);
    if (screen === "settings") await page.locator('[data-action="settings"]').click();
    else await page.locator('[data-action="help"]').click();
    await page.waitForTimeout(80);
    return;
  }
  if (screen === "home") { await goHome(page); return; }
  await goHome(page);
  if (["builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery"].includes(screen)) {
    await page.locator(`.door[data-mode="${screen}"]`).click();
  } else {
    await page.locator('[data-action="settings"]').click();
    await page.locator(`.settings-dialog [data-mode="${screen}"]`).click();
  }
  await page.waitForTimeout(100);
}
async function inspect(page) {
  return page.evaluate(() => {
    const findings = [];
    let textEls = 0;
    const isVisible = (el) => {
      const closed = el.closest("details:not([open])");
      if (closed && !el.closest("summary")) return false;
      if (typeof el.checkVisibility === "function" && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
      const st = getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    let node;
    while ((node = walker.nextNode())) {
      const text = (node.textContent ?? "").replace(/\s+/g, " ").trim();
      if (!text) continue;
      const parent = node.parentElement;
      if (!parent || seen.has(parent)) continue;
      if (parent.closest("script, style, noscript, svg, canvas")) continue;
      if (parent.closest(".sr-only, .visually-hidden")) continue;
      if (!isVisible(parent)) continue;
      const pr = parent.getBoundingClientRect();
      if (pr.width <= 2 || pr.height <= 2) continue;
      seen.add(parent);
      const style = getComputedStyle(parent);
      if (style.textTransform === "none" && parent.closest("[aria-hidden='true']") && text.length < 2) continue;
      textEls++;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = Array.from(range.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
      if (rects.length === 0) continue;
      // Group rects by line (top within half line height).
      const lines = [];
      for (const r of rects) {
        const line = lines.find((l) => Math.abs(l.top - r.top) < Math.max(6, r.height * 0.5));
        if (line) { line.left = Math.min(line.left, r.left); line.right = Math.max(line.right, r.right); line.texts = (line.texts ?? "") + " "; }
        else lines.push({ top: r.top, left: r.left, right: r.right, height: r.height, texts: "" });
      }
      const words = text.split(" ");
      const longestWord = words.reduce((a, b) => (b.length > a.length ? b : a), "");
      const charW = Math.max(4, (rects[0].height * 0.42));
      const expectedMinWidth = Math.min(longestWord.length * charW, 400);
      const elRect = parent.getBoundingClientRect();
      const narrowColumn = lines.length >= 3 && text.replace(/\s/g, "").length / lines.length <= 2.1 && longestWord.length >= 3;
      const widthCrushed = elRect.width > 0 && elRect.width < Math.max(12, expectedMinWidth * 0.65) && longestWord.length >= 4 && text.replace(/\s/g, "").length >= 5;
      const avgLineChars = lines.length ? text.replace(/\s/g, "").length / lines.length : text.length;
      if (narrowColumn || widthCrushed) {
        findings.push({
          text: text.slice(0, 120),
          tag: parent.tagName.toLowerCase(),
          className: typeof parent.className === "string" ? parent.className.slice(0, 120) : "",
          lines: lines.length,
          avgLineChars: Math.round(avgLineChars * 10) / 10,
          longestWord,
          elementWidth: Math.round(elRect.width),
          elementHeight: Math.round(elRect.height),
          expectedMinWidth: Math.round(expectedMinWidth),
          reason: narrowColumn ? "one/two-letter column" : "width crushed below longest word"
        });
      }
    }
    // Also check computed fontSize at 200% scale.
    const bodySize = Number.parseFloat(getComputedStyle(document.body).fontSize);
    return { textEls, findings, bodySize };
  });
}

const report = { generatedAt: new Date().toISOString(), screens: SCREENS, sizes: SIZES.map(([n, w, h]) => ({ name: n, width: w, height: h })), scales: SCALES, matrix: [], instances: [] };
try {
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(PORT, "127.0.0.1", resolve); });
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", serviceWorkers: "block", colorScheme: "dark" });
  await context.addInitScript(() => { try { localStorage.setItem("atomia.quality", "low"); window.__ATOMIA_DETERMINISTIC__ = true; } catch { /* ignore */ } });
  const page = await context.newPage();
  let index = 0;
  for (const [sizeName, width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    for (const lang of ["en", "fa"]) {
      for (const scale of SCALES) {
        await page.goto(BASE, { waitUntil: "domcontentloaded" });
        await page.waitForSelector(".doors", { timeout: 10000 }).catch(() => undefined);
        await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
        await setLang(page, lang);
        await page.evaluate((s) => { document.documentElement.style.fontSize = `${(16 * s) / 100}px`; }, scale);
        for (const screen of SCREENS) {
          await openScreen(page, screen);
          const res = await inspect(page);
          const combo = { size: sizeName, width, height, lang, scale, screen, textEls: res.textEls, bodySize: res.bodySize, findings: res.findings.length };
          report.matrix.push(combo);
          if (res.findings.length > 0) {
            const shotName = `vt-${sizeName}-${lang}-${scale}-${screen}.png`;
            await page.screenshot({ path: path.join(shotDir, shotName) });
            for (const f of res.findings) report.instances.push({ size: sizeName, lang, scale, screen, screenshot: `docs/reports/v7-audit/vertical-text/${shotName}`, ...f });
            console.log("FINDING", sizeName, lang, `${scale}%`, screen, res.findings.length, res.findings[0].reason, JSON.stringify(res.findings[0].text));
          }
          index++;
        }
        console.log(`checked size=${sizeName} lang=${lang} scale=${scale}% (${index} screen combos so far)`);
      }
    }
  }
  await browser.close();
} catch (error) { console.error(error); process.exitCode = 1; } finally {
  server.close();
}
const totalCombos = report.matrix.length;
const badCombos = report.matrix.filter((m) => m.findings > 0).length;
const summary = {
  ...report,
  summary: { combos: totalCombos, screens: SCREENS.length, sizeLangScaleCombos: SIZES.length * 2 * SCALES.length, textElementsChecked: report.matrix.reduce((a, m) => a + m.textEls, 0), badCombos, instances: report.instances.length }
};
fs.writeFileSync(path.join(outDir, "vertical-text.json"), JSON.stringify(summary, null, 2));
const md = [
  "# Atomia v7 — vertical-letter text inventory (stage 70)",
  "",
  `Generated: ${summary.generatedAt}`,
  `Matrix: ${SCREENS.length} screens × 2 languages × ${SIZES.length} viewport sizes (${SIZES.map((s) => `${s[0]} ${s[1]}x${s[2]}`).join(", ")}) × ${SCALES.length} text scales (100%, 200%) = ${totalCombos} combos`,
  `Visible text elements inspected: ${summary.summary.textElementsChecked}`,
  `Violations: ${summary.instances.length} across ${badCombos} combos`,
  "",
  ...(summary.instances.length === 0
    ? ["No vertical-letter / one-letter-column instances reproduced across the full matrix."]
    : ["| Size | Lang | Scale | Screen | Tag | Lines | Avg chars/line | Width | Expected min | Reason | Text | Screenshot |", "| --- | --- | ---: | --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |",
       ...summary.instances.map((i) => `| ${i.size} | ${i.lang} | ${i.scale}% | ${i.screen} | ${i.tag}.${i.className} | ${i.lines} | ${i.avgLineChars} | ${i.elementWidth} | ${i.expectedMinWidth} | ${i.reason} | ${i.text.replaceAll("|", "/")} | ${i.screenshot} |`)])
].join("\n") + "\n";
fs.writeFileSync(path.join(outDir, "vertical-text.md"), md);
console.log(`Vertical-text inventory: ${totalCombos} combos, ${summary.summary.textElementsChecked} text elements, ${summary.instances.length} violations.`);
process.exit(process.exitCode ?? 0);
