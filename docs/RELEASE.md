# Release 6.0.0

## What ships
- Web build: `npm run build` -> `apps/studio/dist` (offline service worker, lazy per-mode chunks).
- Desktop installers: Tauri 2 bundles built by `.github/workflows/release.yml` on Windows, macOS and Linux runners.

## CI release workflow
Trigger manually (`workflow_dispatch`) or push a tag like `v6.0.0`.

Jobs:
1. `quality` — install, typecheck, audit counts, data validation, unit tests, web build, bundle budget
   (initial ≤ 300 KB gzip, total ≤ 1.5 MB gzip).
2. `screenshots` — Playwright deterministic screenshots into `docs/screenshots/`, anti-paper pixel proof
   (flat fixture must fail), artifacts uploaded; optional refresh commit on main.
3. `installers` — matrix (ubuntu-latest, windows-latest, macos-15-intel): generates icon, `tauri icon`,
   builds release bundles and uploads artifacts (msi/nsis, dmg, deb/rpm/AppImage).
4. `publish` (tag pushes only) — downloads installers + screenshots, collects
   exe/msi/deb/rpm/AppImage/dmg, archives `atomia-6.0.0-screenshots.tar.gz`, writes `SHA256SUMS.txt`,
   runs installer size budgets, and publishes the GitHub Release with `docs/RELEASE-6.0.md` as bilingual
   notes via `softprops/action-gh-release` (contents: write).

## Signing (owner step)
Installers are **unsigned**. To sign later:
- Windows: provide `TAURI_SIGNING_PRIVATE_KEY` / certificate and timestamp server secrets.
- macOS: provide Apple Developer ID certificate + notarization credentials.
- Linux: packages are unsigned by default; optionally sign with GPG.
Never commit signing keys to the repository. Until then the release ships unsigned CI-built artifacts
with `SHA256SUMS.txt` for integrity checks; this is documented honestly in the release notes/PROGRESS.

## Local constraints
Heavy builds, screenshots, perf and installers run only on GitHub Actions; local machines run typecheck +
unit tests only. Never disturb other agents/servers on the shared box.
