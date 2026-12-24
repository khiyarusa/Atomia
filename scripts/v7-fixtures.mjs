#!/usr/bin/env node
// Stage 75 — negative fixtures for the screenshot truth gates (plan §5.2).
// Deterministic synthetic PNGs: four plain circles on a gradient (the v6 failure),
// empty stage, flat UI with blank canvas, frozen rich scene. CI asserts each FAILS.
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

const root = process.cwd();
const outDir = path.resolve(root, process.argv[2] || "docs/fixtures/v7");
fs.mkdirSync(outDir, { recursive: true });
const W = 1280, H = 800;

function makePng() { return new PNG({ width: W, height: H }); }
function setPx(png, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const i = (y * png.width + x) * 4;
  png.data[i] = Math.max(0, Math.min(255, Math.round(r)));
  png.data[i + 1] = Math.max(0, Math.min(255, Math.round(g)));
  png.data[i + 2] = Math.max(0, Math.min(255, Math.round(b)));
  png.data[i + 3] = a;
}
function write(name, png) {
  const file = path.join(outDir, name);
  fs.writeFileSync(file, PNG.sync.write(png));
  console.log("fixture", name, fs.statSync(file).size);
}

// (a) four plain circles on a smooth gradient (recreates the v6 complaint).
{
  const png = makePng();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = y / H;
      setPx(png, x, y, 18 + 30 * t + 10 * (x / W), 36 + 40 * t, 82 + 50 * t);
    }
  }
  const circles = [[420, 380, 70, [255, 59, 48]], [820, 380, 70, [248, 250, 252]], [590, 470, 46, [248, 250, 252]], [660, 470, 46, [248, 250, 252]]];
  for (const [cx, cy, rad, col] of circles) {
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) {
      if (x * x + y * y > rad * rad) continue;
      const shade = 0.82 + 0.18 * Math.cos((x + y) / rad);
      setPx(png, cx + x, cy + y, col[0] * shade, col[1] * shade, col[2] * shade);
    }
  }
  write("plain-circles.png", png);
}

// (b) empty stage: dark vignette void with a flat floor line.
{
  const png = makePng();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
      const v = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) * 0.7);
      const floor = y > 560 ? 8 : 0;
      setPx(png, x, y, 8 + 14 * v, 14 + 20 * v + floor, 30 + 34 * v + floor);
    }
  }
  write("empty-stage.png", png);
}

// (c) flat UI with a blank canvas rectangle.
{
  const png = makePng();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) setPx(png, x, y, 18, 22, 34);
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) setPx(png, x, y, c[0], c[1], c[2]); };
  rect(40, 30, 1240, 90, [30, 38, 62]); // top bar
  rect(40, 120, 380, 500, [26, 32, 52]); // side panel
  rect(400, 120, 1240, 760, [8, 10, 18]); // blank canvas
  rect(70, 150, 330, 190, [52, 70, 116]); // fake buttons
  rect(70, 220, 250, 250, [42, 54, 90]);
  write("flat-ui-blank-canvas.png", png);
}

// (d) frozen rich scene: colorful rich synthetic laboratory frame (identical motion frame).
{
  const png = makePng();
  let seed = 20261224;
  const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const u = x / W, v = y / H;
      const wave = Math.sin(u * 9 + v * 5) * 14 + Math.cos(v * 13 - u * 4) * 10;
      const grain = (rand() - 0.5) * 18;
      setPx(png, x, y, 36 + 70 * u + wave + grain, 62 + 90 * v + wave * 0.6 + grain, 110 + 90 * (1 - u) + grain);
    }
  }
  const spheres = 70;
  for (let s = 0; s < spheres; s++) {
    const cx = Math.round(120 + rand() * (W - 240));
    const cy = Math.round(140 + rand() * (H - 280));
    const rad = Math.round(16 + rand() * 54);
    const hue = rand() * 360;
    const [r, g, b] = hslToRgb(hue / 360, 0.72, 0.55);
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) {
      const d2 = x * x + y * y;
      if (d2 > rad * rad) continue;
      const z = Math.sqrt(Math.max(0, rad * rad - d2)) / rad;
      const spec = Math.pow(Math.max(0, z * 0.8 + (-x - y) / (rad * 2.4)), 3) * 1.4;
      setPx(png, cx + x, cy + y, r * (0.5 + 0.5 * z) + 255 * spec, g * (0.5 + 0.5 * z) + 255 * spec, b * (0.5 + 0.5 * z) + 255 * spec);
    }
  }
  for (let i = 0; i < 900; i++) {
    const x = Math.round(rand() * W), y = Math.round(rand() * H), c = [255, 240, 180];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4) setPx(png, x + dx, y + dy, c[0], c[1], c[2]);
  }
  write("frozen-rich.png", png); // gate compares the frame to itself: animation delta = 0
}

function hslToRgb(h, s, l) {
  const k = (n) => (n + h * 12) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
