# Atomia 4.0.0 — The Living, Free, Complete Lab (2026-12-23)

Real, script-verified counts (asserted in CI by `scripts/audit-counts.mjs` and data tests):

- **118** elements with fa/en data, electron configurations, measured/predicted provenance, uses and safety
- **77** hand-curated compounds including 3 isomer pairs, structure recognition and honest ambiguity
- **74** hand-curated, atom-balanced reactions across 8 categories with effects, conditions and safety
- **19** hand-designed missions in **6** story chains
- **635** bilingual catalog strings with fa/en parity tests
- **195** tests in **50** files, Playwright beginner E2E fa+en, a11y checks on **52** screens
- **54** CI screenshots (all modes fa/en × dark/light + periodic detail, menu, 4 WebGL tiers)

## What's new in 4.0 / تازه‌های ۴٫۰
- **Living lab:** atoms breathe/wobble with temperature, bonds spring/pop/glow/break with particles,
  reactions render data-driven glow, color waves, bubbles, precipitate, flame, smoke, steam and heat
  shimmer; day/night lab ambience, restrained optional sound and smooth camera.
- **Free sandbox:** up to 360 particles, 4 containers, 12 addable elements, full tool belt and
  instruments, unlimited undo/redo, named slots, branching, autosave + crash recovery, strict
  experiment JSON import/export, PNG snapshots and honest free-build analysis.
- **Deeper chemistry:** 77 compounds / 74 reactions / 19 missions, indicators, solubility,
  electrochemistry, organic functional groups, periodic trends, yield + rate teaching models, hazard
  guidance and a forbidden-content safety test.
- **Friendlier UI & texts:** canvas-first glass layout, first-run checklist, recents/favorites,
  command palette, guided dismissible hints, warm plain fa/en copy, real progress, XP/levels/streaks,
  9 achievements and cosmetic lab skins.
- **Weak-system optimization:** dynamic resolution scaling, idle frame throttling, visibility pause,
  lazy per-mode chunks, flat 10 MB heap with 0 B soak growth; initial JS ≈81 KB gzip (budget 300 KB),
  total ≈339 KB gzip (budget 1.5 MB), FCP ≈1.0 s, TTI ≈2.2 s on 4× CPU / 4 Mbps.
- **Proof:** hostile-pass tests, beginner scenarios fa+en, 52-screen a11y audit (rem text scaling,
  reduced motion, color-safe signals, keyboard skip path, RTL/LTR) and 54-image visual diff QA.

## Installers / نصب‌کننده‌ها
Built by `.github/workflows/release.yml` on GitHub Actions:
- **Windows:** `.msi` + NSIS `.exe`
- **Linux:** `.deb`, `.rpm`, `.AppImage`
- **macOS (x64):** `.dmg`
- Plus `atomia-4.0.0-screenshots.tar.gz` with all 54 CI screenshots.

## Signing / امضای دیجیتال
Installers are **unsigned** because signing certificates are not available to the project; this is an
owner step documented in `docs/RELEASE.md`. Unsigned builds may show OS warnings; verify downloads from
this official GitHub Release.

نصب‌کننده‌ها **امضا نشده‌اند** چون گواهی امضا در اختیار پروژه نیست؛ این کار بر عهده مالک پروژه است
(docs/RELEASE.md). سیستم‌عامل ممکن است هشدار دهد؛ دانلود را فقط از همین انتشار رسمی GitHub انجام دهید.

## Verification
- Every stage commit 40–49 passed CI: quality (typecheck, counts, data validation, 195 tests in 50
  files, coverage, build, bundle budget), screenshots + visual diff, perf budgets/soak, beginner E2E
  fa+en and a11y 52 screens.
- Reports: `docs/perf-v4.md`, `docs/reports/visual-diff-report.md`, `docs/reports/perf-report.md`,
  `docs/chemistry-v4.md`; audits: `docs/audit-v4.md`, `docs/bug-sweep-v4.md`, `docs/a11y-audit.md`.
- Honest limits: rule-based valence/bonds + curated data, VSEPR-inspired idealised layouts, no quantum
  or ab-initio claims; phase boundaries use 1 atm reference points; instruments in sandbox are playful
  teaching models; installers unsigned.

## Creator / سازنده
**Amin (امین)** · Telegram [@mozrd](https://t.me/mozrd) · Rubika @angosht0 · MIT License
