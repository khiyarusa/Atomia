# Stage 77 — Engine depth — contracts, property tests, Rust speed, budgets

Skills/tools: stage-runner, architecture-guardian, test-engineer, performance-optimizer, security-auditor (stage-runner always; plan §13).
Read first: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md`, this file.

Context: Plan §4.7, §10-§12. Richness must not cost correctness, speed, or access.

## Tasks

- [ ] Contracts doc docs/contracts-v7.md: requires/ensures per plan §10.1 module, enforced in code where possible, each with a failing-if-broken test.
- [ ] Property tests per plan §10.2 (chemistry, engine conservation, rendering data, screenshot metrics, text, persistence); seeds recorded; counterexamples -> regression tests.
- [ ] Rust hot paths: engine, geometry/layout, particle stepping, metrics/census validation where stack allows; batched JS<->WASM buffers, no per-frame chatter; benches in docs/perf-v7.md, >10% regression needs written reason.
- [ ] Perf gates in CI per plan §11 (frame p95 throttled, draw calls, cold start, idle CPU/RAM, bundle size, zero render-loop allocation); tier Auto behaviour tested (hysteresis/dwell/override).
- [ ] A11y gates: axe zero critical/serious on matrix screens, keyboard path for orbit/select/bond, focus visible, targets >=40px, 200% scaling, colour-never-alone checks, reduced-motion suite.
- [ ] Migration: v1-v6 fixtures open losslessly; corrupted save graceful; autosave/atomic discipline verified.
- [ ] Security/robustness sweep: hostile inputs (huge molecules, malformed saves, extreme temperatures) never crash/panic; errors in plain words fa/en.

## Acceptance

- [ ] Contract + property suites green with counts in PROGRESS; perf/a11y gates enforced in CI, numbers vs stage 70 baselines.
- [ ] Weak-profile Low tier still passes census + tier pixel floors (evidence captures).
- [ ] CI green; PROGRESS evidence.

## Evidence for PROGRESS

- Pushed commit SHA on `main` + green CI run links (real test counts).
- Screenshot paths + manifest metrics + census numbers for scenes touched.
- Measured numbers this stage promises (budgets/census/counts), honestly labelled if unmeasured.
- §5.4 visual checklist sign-off for captures this stage produces.

Truth rule (plan §14): done only with pushed commit + green CI +
PROGRESS evidence. Fix red CI first. Stuck >30min: note it, move on,
return later. Never force-push, never touch kumo-moz or server
auto-pause settings, never disturb other agents.
