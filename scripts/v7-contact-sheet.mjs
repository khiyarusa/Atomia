#!/usr/bin/env node
// Stage 75 — contact sheet artifact: all CI captures on one page (plan §5.4).
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const dir = path.resolve(process.argv[2] || process.env.SCREENSHOT_OUT || "screenshots-current");
const out = path.resolve(process.argv[3] || "contact-sheet-v7.png");
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".png")).sort() : [];
if (files.length === 0) { console.error("No screenshots for contact sheet in", dir); process.exit(1); }
const cards = files.map((f) => {
  const data = fs.readFileSync(path.join(dir, f)).toString("base64");
  return `<figure><img src="data:image/png;base64,${data}" alt=""><figcaption>${f.replace(/\.png$/, "")}</figcaption></figure>`;
}).join("\n");
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  body { margin: 0; padding: 20px; background: #0a1020; color: #e2e8f0; font-family: system-ui, sans-serif; }
  h1 { font-size: 22px; margin: 0 0 14px; }
  .grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; }
  figure { margin: 0; background: #121c33; border-radius: 10px; overflow: hidden; border: 1px solid #24355c; }
  img { display: block; width: 100%; height: auto; }
  figcaption { padding: 6px 8px; font-size: 12px; color: #9fb3d9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style></head><body><h1>Atomia v7 — CI screenshot contact sheet (${files.length} captures)</h1><div class="grid">${cards}</div></body></html>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1800, height: 1200 } });
await page.setContent(html, { waitUntil: "load" });
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log("Wrote contact sheet", out, files.length, "captures");
