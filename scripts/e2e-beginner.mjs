#!/usr/bin/env node
// Stage 37 — real-browser beginner proof in English and Persian against the production build.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const distDir = path.join(root, "apps", "studio", "dist");
const PORT = 4175;
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let filePath = path.join(distDir, urlPath === "/" ? "index.html" : urlPath);
  if (!filePath.startsWith(distDir)) { res.writeHead(403); res.end(); return; }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) filePath = path.join(distDir, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(filePath)] ?? "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

const BASE = `http://127.0.0.1:${PORT}/`;
const MAIN_CLASS = { builder: "builder", reactions: "reactions", periodic: "explorer", quests: "quests", quiz: "quiz" };

async function openMode(page, mode) {
  await page.locator(".brand").click();
  await page.waitForSelector(".doors", { state: "attached" }); await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
  await page.locator(`.door[data-mode="${mode}"]`).click();
  await page.waitForSelector(`main.${MAIN_CLASS[mode]}`);
}

async function check(condition, message) {
  if (!condition) throw new Error(message);
}

async function runLanguage(browser, lang) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", serviceWorkers: "block" });
  const page = await context.newPage();
  const moleculeStart = Date.now();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForSelector(".doors", { state: "attached" });
  const primaryChoices = await page.evaluate(() => Array.from(document.querySelectorAll(".hero-actions .primary, .hero-actions .hero-secondary, .continue-chip")).filter((el) => !el.closest("details:not([open])")).length);
  await check(primaryChoices <= 3, `${lang}: home shows ${primaryChoices} primary choices (max 3)`);
  await page.evaluate(() => { const d = document.querySelector("details.home-more-labs"); if (d) d.open = true; });
  if ((await page.locator("html").getAttribute("lang")) !== lang) {
    await page.locator('[data-action="lang"]').click();
    await page.waitForTimeout(250);
  }
  await check((await page.locator("html").getAttribute("lang")) === lang, `${lang}: language did not switch`);

  // 1. Build water: O + H + H -> two bonds -> recognized Water card.
  await page.locator('.door[data-mode="builder"]').click();
  await page.waitForSelector("main.builder");
  await page.locator(".empty-stage .primary").click();
  await page.waitForTimeout(150);
  const hydrogenButton = page.locator(".atom-button").nth(0); // PALETTE[0] = H
  await hydrogenButton.click();
  await hydrogenButton.click();
  await page.waitForTimeout(200);
  await check(((await page.locator("main.builder .stat").first().textContent()) ?? "").includes(lang === "en" ? "3" : "۳"), `${lang}: expected 3 atoms after O+2H`);
  // Selected atom is the last H (index 2); connect it to O (index 0) via keyboard path.
  await page.locator(".status-card .keyboard-connect select").selectOption("0");
  await page.waitForTimeout(200);
  // With no selection, use the Connect two atoms pair selects: O (0) to H (1).
  const pair = page.locator(".pair-select");
  await pair.locator("select").nth(0).selectOption("0");
  await pair.locator("select").nth(1).selectOption("1");
  await pair.locator("button").click();
  await page.waitForSelector(".compound-card .match-badge.structure");
  const compoundName = (await page.locator(".compound-card h2").textContent()) ?? "";
  await check(compoundName.includes(lang === "en" ? "Water" : "آب"), `${lang}: water not recognized (got ${compoundName})`);
  const waterMs = Date.now() - moleculeStart;
  await check(waterMs < 180000, `${lang}: first molecule took ${waterMs} ms (budget < 180000 ms)`);
  console.log(`Beginner first-molecule time (${lang}): ${waterMs} ms < 180000 ms`);

  // 2. Save to gallery.
  await page.locator(".compound-card .primary.save-button").click();
  await page.waitForSelector(".toast");
  const galleryCount = await page.evaluate(() => JSON.parse(localStorage.getItem("atomia.gallery.v1") || "[]").length);
  await check(galleryCount === 1, `${lang}: gallery save failed`);

  // 3. Run the H2 + O2 reaction.
  await openMode(page, "reactions");
  await page.locator(".reactions .panel-card .primary").first().click();
  await page.waitForSelector(".equation");
  await check(((await page.locator(".equation").textContent()) ?? "").includes("2H2 + O2 → 2H2O"), `${lang}: reaction equation wrong`);

  // 4. Complete the first mission.
  await openMode(page, "quests");
  const checkboxes = page.locator('.quest-detail input[type="checkbox"]');
  const boxCount = await checkboxes.count();
  for (let i = 0; i < boxCount; i++) await checkboxes.nth(i).click();
  await page.locator(".learning-check .quiz-option", { hasText: /H2O/ }).first().click();
  await page.locator(".quest-detail .builder-actions .primary").click();
  await page.waitForSelector('.quest-detail .detail-fact[role="status"]');
  const completed = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("atomia.progress.v1") || '{"completed":{}}').completed).length);
  await check(completed >= 1, `${lang}: mission completion not persisted`);

  // 5. Reveal a flashcard and rate it.
  await openMode(page, "quiz");
  await page.locator(".flashcard-card .primary").click();
  await page.locator(".flashcard-card .primary").click();
  await page.waitForTimeout(200);
  const totals = await page.evaluate(() => JSON.parse(localStorage.getItem("atomia.v2.progress.quiz") || '{"answered":0}'));
  await check(Number(totals.answered) >= 1, `${lang}: quiz practice not persisted`);
  // 6. Creator corner in About: discreet, external, labelled links fa/en.
  await page.locator('[data-action="settings"]').click();
  await page.locator('.settings-dialog [data-mode="about"]').click();
  await page.waitForSelector("main.about .creator-corner a");
  const creator = await page.evaluate(() => Array.from(document.querySelectorAll("main.about .creator-corner a")).map((a) => ({ href: a.getAttribute("href"), label: a.getAttribute("aria-label"), target: a.getAttribute("target"), rel: a.getAttribute("rel") })));
  await check(creator.length === 2, `${lang}: creator corner should have 2 links (got ${creator.length})`);
  await check(creator[0].href === "https://t.me/mozrd" && creator[1].href === "https://rubika.ir/angosht0", `${lang}: creator links wrong`);
  await check(creator.every((l) => l.target === "_blank" && (l.rel || "").includes("noreferrer") && (l.label || "").length > 4), `${lang}: creator links need labels/target/rel`);
  await check(errors.length === 0, `${lang}: page errors ${errors.join(" | ")}`);
  await context.close();
  console.log(`E2E beginner scenario PASS (${lang})`);
}

try {
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(PORT, "127.0.0.1", resolve); });
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  await runLanguage(browser, "en");
  await runLanguage(browser, "fa");
  await browser.close();
  console.log("All beginner E2E scenarios passed.");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  try { server.close(); } catch { /* ignore */ }
  process.exit(process.exitCode ?? 0);
}
