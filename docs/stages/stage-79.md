# Stage 79 — Release 7.0.0 — real screenshots, honest notes

Skills/tools: stage-runner, release-manager, docs-examples-writer (stage-runner always; plan §13).
Read first: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md`, this file.

Context: Plan §5, §9, §14. Ship it with pictures that tell the truth.

## Tasks

- [ ] Version bump to 7.0.0 everywhere (app, packages, installer metadata); CHANGELOG + release notes fa/en in human words (copy lint green), honest limits stated.
- [ ] Final capture run from release build: full §5.1 matrix, manifests + metrics + census, gates green, §5.4 checklist signed for release images; README fa/en updated with these captures only.
- [ ] Release assets built in CI (installers/packages per existing pipeline), sizes + checksums recorded; unsigned honestly labelled if signing secrets remain owner-only (blocker recorded, never faked).
- [ ] GitHub Release 7.0.0 published with assets, screenshots, notes; links verified from a clean fetch; README image links resolve.
- [ ] Final PROGRESS entry: stage 70->79 evidence summary, census/metric before-after table (v6 plain vs v7 rich), budget table, known limits, owner-only blockers if any.
- [ ] Handover note docs/handover-v7.md: how to capture/gate screenshots, tier tuning knobs, where contracts/tests live, what to watch next.

## Acceptance

- [ ] Release 7.0.0 live with real rich screenshots passing §5 gates (links + metrics in PROGRESS).
- [ ] CI green on release commit; watch can be removed only after supervision verifies this evidence.
- [ ] PROGRESS final entry complete; no inflated claims.

## Evidence for PROGRESS

- Pushed commit SHA on `main` + green CI run links (real test counts).
- Screenshot paths + manifest metrics + census numbers for scenes touched.
- Measured numbers this stage promises (budgets/census/counts), honestly labelled if unmeasured.
- §5.4 visual checklist sign-off for captures this stage produces.

Truth rule (plan §14): done only with pushed commit + green CI +
PROGRESS evidence. Fix red CI first. Stuck >30min: note it, move on,
return later. Never force-push, never touch kumo-moz or server
auto-pause settings, never disturb other agents.
