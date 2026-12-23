# Atomia 3.0.0 — Final Complete Professional Product (2026-12-23)

Real, script-verified counts (asserted in CI by `scripts/audit-counts.mjs` and data tests):

- **118** elements with complete fa/en data: electron configuration, standard state, measured/predicted
  provenance, uses and safety notes
- **65** hand-curated compounds, including 3 isomer pairs; structure + honest formula/ambiguity recognition
- **64** hand-curated, atom-balanced reactions across all 8 categories with energy direction,
  conditions, observations and safety
- **17** hand-designed missions in **6** story chains
- **134** tests in **33** files (+ Playwright E2E en/fa + a11y checks on 48 screens)
- **54** CI screenshots: every mode fa/en × light/dark, periodic detail, more menu, 4 WebGL tiers × 2 languages

## Highlights / نکات برجسته
- **Complete product:** all 8 modes deepened (builder charges/bond editor/JSON; reactions predict/run/
  pathways/stoichiometry/temperature/pH-titration; periodic filters/heatmaps/3D/compare; quests reset;
  quiz spaced repetition + topic mastery; gallery thumbnails/rename/filters; sandbox cap/step/load;
  states observations/pressure notes).
- **Design system:** light + dark themes (WCAG AA token contrast), shared feedback components
  (dialogs, toasts, empty/loading/error), error boundary, offline + update banners, ErrorBoundary.
- **Graphics:** batched labels, fresnel rim, contact shadows, lone-pair dots, charge labels, aromatic
  bonds, schematic orbital cloud, reaction particles, lab ambience, adaptive Lite/Balanced/High/Ultra
  tiers with deterministic per-tier CI frame budgets and a working 2D schematic fallback.
- **Performance & robustness:** shared bundle gate (initial ≤300 KB, total ≤1.5 MB gzip), TTI ≤5 s,
  32-switch soak heap budgets, offline service worker, corrupt-save sanitizers, quota-safe storage,
  WebGL context-loss recovery.
- **Quality proof:** chemistry torture fuzz, state-machine fuzz, E2E beginner scenarios in fa+en,
  accessibility checks (names/labels/h1/skip link/RTL/LTR formulas/44px targets) across 48 screens.
- **Bug sweep:** fixed dropped reactions, hidden fallback reaction, canonical-hash bond direction bug,
  hydrate naming, light-theme bloom, dead code, raw Persian digits, lanthanide grid rows and more
  (`docs/bug-sweep-v3.md`).

## Installers / نصب‌کننده‌ها
Built by `.github/workflows/release.yml` on GitHub Actions for:
- **Windows:** `.msi` + NSIS `.exe`
- **Linux:** `.deb`, `.rpm`, `.AppImage`
- **macOS (x64):** `.dmg`
- Plus `atomia-3.0.0-screenshots.tar.gz` with all 54 CI screenshots.

**Signing / امضای دیجیتال:** installers are **unsigned** because signing certificates are not available
to the project; this is an owner step documented in `docs/RELEASE.md`. Unsigned builds may show OS
warnings; verify downloads from this official GitHub Release.

نصب‌کننده‌ها **امضا نشده‌اند** چون گواهی امضا در اختیار پروژه نیست؛ این کار بر عهده مالک پروژه است
(docs/RELEASE.md). سیستم‌عامل ممکن است هشدار دهد؛ دانلود را فقط از همین انتشار رسمی GitHub انجام دهید.

## Verification
- Web + desktop builds, tests, audit counts, E2E and a11y checks run in CI on every commit; release
  workflow builds installers and publishes this release with assets.
- Reports: `docs/reports/perf-report.md`, `visual-diff-report.md`, `coverage-summary.json`;
  audits: `docs/audit-v3.md`, `docs/bug-sweep-v3.md`, `docs/a11y-audit.md`, `docs/usability-v3.md`.
- Honest limits: rule-based valence/bonds + curated data, VSEPR-inspired idealised layouts, no quantum
  or ab-initio claims; phase boundaries use 1 atm reference points.

## Creator / سازنده
**Amin (امین)** · Telegram [@mozrd](https://t.me/mozrd) · Rubika @angosht0 · MIT License
