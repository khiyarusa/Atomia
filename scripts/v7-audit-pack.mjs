#!/usr/bin/env node
// Stage 70 — copy the current CI hero captures into docs/reports/v7-audit/captures
// and build a labelled contact sheet (fa/en × light/dark) for the audit.
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

const root = process.cwd();
const srcDir = path.join(root, "docs", "screenshots");
const outDir = path.join(root, "docs", "reports", "v7-audit");
const capDir = path.join(outDir, "captures");
fs.mkdirSync(capDir, { recursive: true });

const scenes = ["home", "builder", "periodic", "reactions", "states", "sandbox", "gallery", "quests", "quiz", "about"];
const variants = [
  ["en", "dark", "en.png"],
  ["fa", "dark", "fa.png"],
  ["en", "light", "en-light.png"],
  ["fa", "light", "fa-light.png"]
];
const files = [];
for (const scene of scenes) {
  for (const [, , suffix] of variants) {
    const name = `${scene}-${suffix}`;
    if (fs.existsSync(path.join(srcDir, name))) files.push(name);
  }
}
if (fs.existsSync(path.join(srcDir, "periodic-detail-en.png"))) files.push("periodic-detail-en.png");
for (const name of files) fs.copyFileSync(path.join(srcDir, name), path.join(capDir, name));

function resize(png, tw, th) {
  const out = new PNG({ width: tw, height: th });
  for (let y = 0; y < th; y++) {
    for (let x = 0; x < tw; x++) {
      const sx = Math.min(png.width - 1, Math.floor((x / tw) * png.width));
      const sy = Math.min(png.height - 1, Math.floor((y / th) * png.height));
      const si = (sy * png.width + sx) * 4;
      const di = (y * tw + x) * 4;
      out.data[di] = png.data[si]; out.data[di + 1] = png.data[si + 1]; out.data[di + 2] = png.data[si + 2]; out.data[di + 3] = 255;
    }
  }
  return out;
}
const rows = scenes;
const tw = 320, th = 200, cols = 4, gap = 6;
const sheet = new PNG({ width: cols * (tw + gap) + gap, height: rows.length * (th + gap) + gap });
sheet.data.fill(12);
for (let r = 0; r < rows.length; r++) {
  for (let c = 0; c < cols; c++) {
    const name = `${rows[r]}-${variants[c][2]}`;
    const p = path.join(srcDir, name);
    if (!fs.existsSync(p)) continue;
    const img = resize(PNG.sync.read(fs.readFileSync(p)), tw, th);
    const ox = gap + c * (tw + gap), oy = gap + r * (th + gap);
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
      const si = (y * tw + x) * 4, di = ((oy + y) * sheet.width + (ox + x)) * 4;
      sheet.data[di] = img.data[si]; sheet.data[di + 1] = img.data[si + 1]; sheet.data[di + 2] = img.data[si + 2]; sheet.data[di + 3] = 255;
    }
  }
}
fs.writeFileSync(path.join(outDir, "contact-sheet.png"), PNG.sync.write(sheet));
fs.writeFileSync(path.join(outDir, "contact-sheet.json"), JSON.stringify({
  generatedAt: new Date().toISOString(),
  source: "docs/screenshots (CI-captured v6 baselines)",
  rows: scenes,
  columns: variants.map((v) => `${v[0]}-${v[1]}`),
  files
}, null, 2));
console.log(`Copied ${files.length} captures to docs/reports/v7-audit/captures and wrote contact-sheet.png (${rows.length}x${cols})`);
