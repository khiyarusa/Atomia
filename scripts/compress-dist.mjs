import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
const dir = path.join(process.cwd(), "apps", "studio", "dist", "assets");
if (!fs.existsSync(dir)) { console.error("Run npm run build first"); process.exit(1); }
let rawTotal = 0, gzipTotal = 0, brotliTotal = 0, count = 0;
for (const file of fs.readdirSync(dir)) {
  if (!/\.(js|css|html)$/.test(file)) continue;
  const full = path.join(dir, file);
  const data = fs.readFileSync(full);
  const gz = zlib.gzipSync(data, { level: 9 });
  const br = zlib.brotliCompressSync(data);
  fs.writeFileSync(full + ".gz", gz);
  fs.writeFileSync(full + ".br", br);
  rawTotal += data.length; gzipTotal += gz.length; brotliTotal += br.length; count++;
}
const savings = rawTotal > 0 ? Math.round((1 - brotliTotal / rawTotal) * 100) : 0;
console.log(`Compressed ${count} assets: raw ${rawTotal} B → gzip ${gzipTotal} B → brotli ${brotliTotal} B (${savings}% saved vs raw)`);
if (!fs.existsSync(path.join(process.cwd(), "docs"))) fs.mkdirSync(path.join(process.cwd(), "docs"));
fs.writeFileSync(path.join(process.cwd(), "perf-compression.json"), JSON.stringify({ count, rawTotal, gzipTotal, brotliTotal, savingsPercent: savings }, null, 2));
