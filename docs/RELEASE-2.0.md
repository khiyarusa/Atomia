# Atomia 2.0.0 — Depth, Beauty & Performance

Real, verified counts (asserted in CI):

- **118** elements with electron shells and properties
- **62** hand-curated compounds with fa/en names, properties, uses, hazards, fun facts and source notes
- **62** hand-curated reactions, each atom-balanced and charge-checked, with names, observations and safety
- **17** hand-designed missions in **6** story chains with hints, rewards and learning checks
- **30** CI screenshots: every mode in English + Persian (RTL) and builder WebGL tiers low/medium/high

## Highlights

- **Glossy WebGL chemistry lab**: clearcoat atoms, capped bond cylinders, electron-shell orbitals,
  ambient particles, bloom on high tiers, soft vignette, smooth camera and adaptive quality with
  manual override — Three.js lazy-loaded only when needed.
- **Beginner-first, deep enough for experts**: three big doors on home, guided water tour, printable
  PNG share cards, per-mode progress, undo/redo, single-substance decompositions, gas-law playground.
- **Honest engineering**: no inflated counts, every datum sourced, no quantum claims.
- **Weak-system optimised**: initial JS ≈ 62 KB gzip, total JS ≈ 278 KB gzip, modes code-split,
  large molecule layout in a Web Worker, FCP 768 ms on a 4× CPU / 4 Mbps throttled profile.
- **Quality gates**: fuzz + property + UI interaction + regression tests, coverage 97.89% lines
  (chemistry engine), pixel diff visual QA, screenshots/installers built on GitHub Actions.

## Screenshots (captured in CI)

![Home English](https://raw.githubusercontent.com/khiyarusa/Atomia/v2.0.0/docs/screenshots/home-en.png)
![Molecule Builder](https://raw.githubusercontent.com/khiyarusa/Atomia/v2.0.0/docs/screenshots/builder-en.png)
![Missions](https://raw.githubusercontent.com/khiyarusa/Atomia/v2.0.0/docs/screenshots/quests-en.png)
![Home فارسی](https://raw.githubusercontent.com/khiyarusa/Atomia/v2.0.0/docs/screenshots/home-fa.png)

More in the [README gallery](README.md#gallery--real-ci-screenshots-stage-28).

## Installers

Built by `.github/workflows/release.yml` on `ubuntu-latest`, `windows-latest` and `macos-latest`:
Windows `.msi`/`.exe` (NSIS), macOS `.dmg`/`.app`, Linux `.deb`/`.rpm`/`.AppImage` (Tauri 2).
Installers are unsigned for this preview (see `docs/RELEASE.md`).

## Creator

**Amin (امین)** · Telegram [@mozrd](https://t.me/mozrd) · Rubika @angosht0
