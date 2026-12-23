# Release 1.0

## What ships
- Web build: npm run build -> apps/studio/dist.
- Desktop installers: Tauri 2 bundles built by .github/workflows/release.yml on Windows, macOS and Linux runners.

## CI release workflow
Trigger manually (workflow_dispatch) or push a tag like v1.0.0.

Jobs:
1. quality — install, typecheck, data validation, unit tests, web build and gzip bundle budget.
2. screenshots — Playwright renders English and Persian screenshots into docs/screenshots/, uploads artifacts and refreshes committed images on the default branch.
3. installers — matrix (ubuntu-latest, windows-latest, macos-latest): generates the app icon from scripts/generate-icon.mjs, runs tauri icon, builds release bundles and uploads artifacts (msi/nsis, dmg/app, deb/rpm/AppImage).

## Signing (owner step)
Initial installers are unsigned, acceptable for 1.0 preview. To sign later:
- Windows: provide TAURI_SIGNING_PRIVATE_KEY / certificate and timestamp server secrets.
- macOS: provide Apple Developer ID certificate + notarization credentials.
- Linux: packages are unsigned by default; optionally sign with GPG.
Never commit signing keys to the repository.

## Local constraints
Heavy builds and installers run only on GitHub Actions; local machines run typecheck + unit tests only.
