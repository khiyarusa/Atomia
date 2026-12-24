#!/usr/bin/env node
// Stage 76 — copy lint (plan §9): flags AI-sounding marketing words in app strings,
// README en/fa and release notes. Friendly micro-feedback is allowlisted with reasons below.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const PURGE = [/\bunlock(s|ed|ing)?\b/i, /\bseamless(ly)?\b/i, /\brevolutionary\b/i, /\bcutting-edge\b/i, /\bdelv(e|ing)\b/i, /\belevat(e|ing)\b/i, /\bsupercharg(e|ing)\b/i, /in today'?s fast-paced/i];
const ALLOW = new Map([
  ["Mix!", "short action label, not marketing"],
  ["Correct!", "instant feedback, not marketing"],
  ["You built water!", "instant feedback, not marketing"],
  ["Your prediction was right!", "instant feedback, not marketing"],
  ["All caught mistakes reviewed!", "short feedback, not marketing"],
  ["Lab loop complete!", "short feedback, not marketing"]
]);
const files = ["packages/ui/src/i18n.ts", "README.md", "README.fa.md", "CHANGELOG.md", "docs/RELEASE-6.0.md", "docs/RELEASE-7.0.md"].filter((f) => fs.existsSync(path.join(root, f)));
const hits = [];
let scanned = 0;
for (const rel of files) {
  const text = fs.readFileSync(path.join(root, rel), "utf8");
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    scanned++;
    for (const re of PURGE) {
      if (re.test(line)) hits.push(`${rel}:${i + 1}: ${line.trim().slice(0, 140)}`);
    }
    if (rel === "packages/ui/src/i18n.ts") {
      const m = line.match(/en:\s*"([^"]+)"/);
      if (m && !ALLOW.has(m[1]) && /!(\s|"|$)/.test(m[1]) && (m[1].match(/!/g) ?? []).length > 1) hits.push(`${rel}:${i + 1}: exclamation spam: ${m[1]}`);
    }
  });
}
if (hits.length) {
  console.error(`Copy lint FAILED — ${hits.length} hit(s):\n${hits.map((h) => `- ${h}`).join("\n")}`);
  process.exit(1);
}
console.log(`Copy lint PASS — ${files.length} files, ${scanned} lines scanned, 0 purge-list hits (${ALLOW.size} allowlisted friendly feedback labels).`);
