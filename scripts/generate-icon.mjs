import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
const size = 512;
const output = path.resolve(process.argv[2] ?? "apps/studio/src-tauri/icons/icon.png");
function crc32(buffer) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) crc = table[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const typeBuffer = Buffer.from(type, "ascii"); const length = Buffer.alloc(4); length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}
const mix = (a, b, t) => a + (b - a) * t;
function ellipseHit(x, y, angle, rx, ry, thickness) {
  const dx = x - size / 2; const dy = y - size / 2; const c = Math.cos(angle); const s = Math.sin(angle);
  const ex = (dx * c + dy * s) / rx; const ey = (-dx * s + dy * c) / ry; const d = Math.hypot(ex, ey);
  return Math.abs(d - 1) < thickness;
}
function pixel(x, y) {
  const dx = (x - size / 2) / size; const dy = (y - size / 2) / size; const radial = Math.min(1, Math.hypot(dx, dy) * 1.6);
  let r = mix(20, 7, radial); let g = mix(32, 11, radial); let b = mix(70, 22, radial);
  if (ellipseHit(x, y, Math.PI / 3, 190, 78, 0.035)) { r = 56; g = 189; b = 248; }
  if (ellipseHit(x, y, -Math.PI / 3, 190, 78, 0.035)) { r = 167; g = 139; b = 250; }
  if (ellipseHit(x, y, 0, 190, 78, 0.028)) { r = 52; g = 211; b = 153; }
  const center = Math.hypot(x - size / 2, y - size / 2);
  if (center < 64) { const t = center / 64; r = mix(238, 56, t); g = mix(242, 130, t); b = mix(255, 200, t); }
  return [Math.round(r), Math.round(g), Math.round(b), 255];
}
const raw = Buffer.alloc((size * 4 + 1) * size);
for (let y = 0; y < size; y++) {
  const rowStart = y * (size * 4 + 1); raw[rowStart] = 0;
  for (let x = 0; x < size; x++) { const [r, g, b, a] = pixel(x, y); const o = rowStart + 1 + x * 4; raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a; }
}
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
fs.mkdirSync(path.dirname(output), { recursive: true }); fs.writeFileSync(output, png);
console.log("Generated", output, png.length, "bytes");
