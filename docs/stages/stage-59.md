# Stage 59 — Release 5.0.0 — published and verified

Part of Atomia v5 fix update. Read `docs/100-v5-fix-plan.md` and
`docs/101-auto-continue-v5.md` first. Ground rules there are binding.

## Work

- Version bump everywhere (package.json, Tauri, UI version), CHANGELOG, docs/RELEASE-5.0.md fa/en with real counts and CI screenshots.
- GitHub Actions builds: Windows exe+msi, Linux deb/AppImage/rpm, macOS dmg; tag v5.0.0; GitHub Release published with all assets; verify assets exist and sizes sane via gh release view.
- README fa/en final: hero CI screenshot first, honest feature/count list, creator corner (Amin, Telegram @mozrd, Rubika @angosht0).
- Final evidence in PROGRESS.md: stage 50-59 commit hashes, CI run IDs, screenshot artifact links, release URL. Claim nothing not linked.
- Gate: release live and verified from GitHub; CI green on release commit. Then stop and report.

## Done means

Pushed commit on `main` + CI green on that commit + PROGRESS.md entry
with commit hash, CI run evidence, and screenshot evidence if visual.
Your own claim never counts.
