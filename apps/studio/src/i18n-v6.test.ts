import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { allStrings } from "@atomia/ui";

const SRC = path.resolve(__dirname);

describe("stage 68 i18n + copy + hard-coded string gates", () => {
  it("keeps a large bilingual catalog with true fa/en parity", () => {
    const entries = allStrings();
    expect(entries.length).toBeGreaterThanOrEqual(760);
    for (const entry of entries) {
      expect(entry.en.trim().length, entry.key).toBeGreaterThan(0);
      expect(entry.fa.trim().length, entry.key).toBeGreaterThan(0);
      expect(/[\u0600-\u06FF]/.test(entry.fa), `Persian script in ${entry.key}`).toBe(true);
    }
  });
  it("has no hard-coded placeholder or default experiment name strings left in UI sources", () => {
    const files = fs.readdirSync(SRC).filter((name) => name.endsWith(".tsx") && !name.includes(".test."));
    const problems: string[] = [];
    for (const file of files) {
      const source = fs.readFileSync(path.join(SRC, file), "utf8");
      if (/placeholder="[^"]+"/.test(source)) problems.push(`${file}: literal placeholder attribute`);
      if (/aria-label="[A-Za-z]/.test(source)) problems.push(`${file}: literal aria-label`);
      if (source.includes('"My experiment"')) problems.push(`${file}: hard-coded experiment name`);
      const literalJsx = source.match(/>[A-Za-z][A-Za-z ,.?!–-]{3,}</g) ?? [];
      for (const match of literalJsx) {
        if (!match.includes("Atomia") && !match.includes("Ctrl K")) problems.push(`${file}: literal JSX text ${match}`);
      }
    }
    expect(problems).toEqual([]);
  });
  it("has no TODO/FIXME stubs shipped in source", () => {
    const root = path.resolve(SRC, "../../..");
    const targets = [path.join(root, "apps/studio/src"), path.join(root, "packages/ui/src")];
    const hits: string[] = [];
    for (const dir of targets) {
      for (const file of fs.readdirSync(dir)) {
        if (!/\.(ts|tsx)$/.test(file) || file.includes(".test.")) continue;
        const text = fs.readFileSync(path.join(dir, file), "utf8");
        if (/\b(TODO|FIXME)\b/.test(text)) hits.push(`${path.relative(root, path.join(dir, file))}`);
      }
    }
    expect(hits).toEqual([]);
  });
});
