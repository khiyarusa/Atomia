# Stage 75 — Screenshot truth system — CI fails on plain scenes

Skills/tools: stage-runner, test-engineer, bug-hunter, release-manager (stage-runner always; plan §13).
Read first: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md`, this file.

Context: Plan §5 complete. This stage makes Amin's complaint mechanically impossible to ship again.

## Tasks

- [ ] Capture pipeline: deterministic scene state (scene/camera/tier/theme/lang/viewport/seed), sidecar JSON manifest per PNG (provenance + census + metrics), committed script + CI job; no manual retouching path.
- [ ] Pixel gates implemented (plan §5.2 table) on full frame and canvas region; thresholds calibrated from stage 70/74 numbers, locked at/above plan floors, tier floors per plan; thresholds file reviewed like code.
- [ ] Negative fixtures committed and wired: (a) four plain circles on gradient, (b) empty stage, (c) flat UI blank canvas, (d) frozen rich scene; each must FAIL gates in CI at every tier floor.
- [ ] Positive fixtures: approved hero captures pass on Ubuntu+Windows runners; variance measured, margins recorded.
- [ ] Census gates: live census vs manifest minimums asserted in CI (plan §5.3); mismatch fails even if pixels pass.
- [ ] Baselines + perceptual diff with seed tolerance; baseline update requires re-signed §5.4 checklist; retire auto-refresh [skip ci] for hero screenshots (plan §5.5).
- [ ] Contact-sheet artifact generation; metrics unit tests (known images) + property tests (flat always fails, detail monotonic).
- [ ] README fa/en screenshots replaced with gated captures; every image has manifest; links verified.

## Acceptance

- [ ] Deliberately plain fixture turns CI red (evidence: CI run link in PROGRESS); real captures green on both runners.
- [ ] Gate thresholds + calibration data recorded in docs/visual-qa.md update.
- [ ] CI green on main with gates enforced (not report-only); PROGRESS evidence.

## Evidence for PROGRESS

- Pushed commit SHA on `main` + green CI run links (real test counts).
- Screenshot paths + manifest metrics + census numbers for scenes touched.
- Measured numbers this stage promises (budgets/census/counts), honestly labelled if unmeasured.
- §5.4 visual checklist sign-off for captures this stage produces.

Truth rule (plan §14): done only with pushed commit + green CI +
PROGRESS evidence. Fix red CI first. Stuck >30min: note it, move on,
return later. Never force-push, never touch kumo-moz or server
auto-pause settings, never disturb other agents.
