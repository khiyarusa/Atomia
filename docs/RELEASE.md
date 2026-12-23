# Release 4.0.0

## What ships
- Web build: npm run build -> apps/studio/dist.
- Desktop installers: Tauri 2 bundles built by .github/workflows/release.yml on Windows, macOS and Linux runners.

## CI release workflow
Trigger manually (workflow_dispatch) or push a tag like v1.0.0.

Jobs:
1. quality — install, typecheck, data validation, unit tests, web build and gzip bundle budget.
2. screenshots — Playwright renders English and Persian screenshots into docs/screenshots/, uploads artifacts and refreshes committed images on the default branch.
3. installers — matrix (ubuntu-latest, windows-latest, macos-15-intel): generates the app icon from scripts/generate-icon.mjs, runs tauri icon, builds release bundles and uploads artifacts (msi/nsis, dmg/app, deb/rpm/AppImage).
4. publish (tag pushes only) — downloads installer artifacts + CI screenshots, collects exe/msi/deb/rpm/AppImage/dmg files, archives screenshots, and publishes the GitHub Release with `docs/RELEASE-4.0.md` as bilingual notes via `softprops/action-gh-release` (contents: write).

## Signing (owner step)
Installers are unsigned, acceptable for the 2.0 preview. To sign later:
- Windows: provide TAURI_SIGNING_PRIVATE_KEY / certificate and timestamp server secrets.
- macOS: provide Apple Developer ID certificate + notarization credentials.
- Linux: packages are unsigned by default; optionally sign with GPG.
Never commit signing keys to the repository.

## Local constraints
Heavy builds and installers run only on GitHub Actions; local machines run typecheck + unit tests only.
