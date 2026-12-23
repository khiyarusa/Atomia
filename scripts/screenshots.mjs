import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
const root = process.cwd();
const outDir = path.join(root, "docs", "screenshots");
fs.mkdirSync(outDir, { recursive: true });
const server = spawn("npm", ["run", "preview", "-w", "@atomia/studio", "--", "--port", "4173", "--strictPort"], { cwd: root, stdio: "inherit" });
async function waitForServer(url, attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    try { const res = await fetch(url); if (res.ok) return true; } catch { /* retry */ }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}
async function shot(page, name) { await page.waitForTimeout(450); await page.screenshot({ path: path.join(outDir, name), fullPage: false }); console.log("Captured", name); }
try {
  const ready = await waitForServer("http://127.0.0.1:4173/");
  if (!ready) throw new Error("Preview server did not start");
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await shot(page, "home-en.png");
  await page.locator(".door-build").click(); await page.waitForTimeout(900); await shot(page, "builder-en.png");
  await page.locator(".brand").click(); await page.locator(".door-explore").click(); await shot(page, "periodic-en.png");
  await page.locator(".brand").click(); await page.locator(".door-react").click(); await shot(page, "reactions-en.png");
  await page.locator(".brand").click(); await page.locator(".more-menu summary").click(); await page.locator(".more-item", { hasText: "Design System" }).click(); await page.waitForTimeout(300); await shot(page, "design-en.png");
  for (const tier of ["low", "medium", "high"]) {
    await page.evaluate((value) => localStorage.setItem("atomia.quality", value), tier);
    await page.goto(`http://127.0.0.1:4173/?quality=${tier}`, { waitUntil: "networkidle" });
    await page.locator(".more-menu summary").click();
    await page.locator(".more-item", { hasText: "Gallery" }).click();
    await page.locator('[role="tab"]', { hasText: "Showcase" }).click();
    await page.locator(".gallery-card .chip", { hasText: "Open in builder" }).first().click();
    await page.waitForTimeout(1100);
    await shot(page, `builder-tier-${tier}.png`);
  }
  await page.evaluate(() => localStorage.removeItem("atomia.quality"));
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.locator(".brand").click();
  await page.locator(".brand").click(); await page.locator('.topbar-actions button[aria-label="Language"]').click(); await page.waitForTimeout(300); await shot(page, "home-fa.png");
  await page.locator(".door-build").click(); await page.waitForTimeout(900); await shot(page, "builder-fa.png");
  await page.locator(".brand").click(); await page.locator(".more-menu summary").click(); await page.locator(".more-item").first().waitFor(); await shot(page, "more-menu-fa.png");
  await browser.close();
} catch (error) { console.error(error); process.exitCode = 1; } finally { try { server.kill("SIGKILL"); } catch { /* ignore */ } process.exit(process.exitCode ?? 0); }
