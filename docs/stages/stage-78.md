# Stage 78 — Acceptance — beginner, visual review, matrix, bug sweep

Skills/tools: stage-runner, bug-hunter, accessibility-checker, i18n-rtl-checker, cute-ux-guardian (stage-runner always; plan §13).
Read first: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md`, this file.

Context: Plan §5.4, §7.3, §12, §14. Prove the whole thing the way Amin will see it: pictures first, then the beginner path, then the matrix.

## Tasks

- [ ] Beginner script (fa and en, fresh profile): first success (build water or guided equivalent) within 3 minutes, max-3 respected, tips help not hinder; timed evidence + screen captures in PROGRESS.
- [ ] Visual review: every release screenshot re-checked against §5.4 checklist, signed per image; contact sheets fa/en x light/dark x tiers linked; any 'mockup?' doubt = redo scene, re-capture, re-gate.
- [ ] Full matrix run: modes x fa/en x light/dark x tiers (builder all, others High+Low) x 3 window sizes x reduced-motion; pixel gates + census + text geometry + axe all green.
- [ ] Bug sweep: hostile/edge pass (resize storms, tier switching mid-animation, language switch mid-reaction, save/load mid-effect, offline, weak profile); bugs fixed or recorded with severity; no gate weakened to pass.
- [ ] Capability/mode census diff vs v6: nothing silently dropped; hiding != deleting verified.
- [ ] Docs refresh: rendering-v7, visual-qa, perf-v7, contracts-v7, audit-v7 closure (stage 70 failures -> fixed evidence), DECISIONS.md current.

## Acceptance

- [ ] Acceptance evidence complete in PROGRESS: beginner timings, signed checklists, matrix results, sweep list.
- [ ] Zero critical/serious axe, zero plain-scene gate failures, zero vertical-text instances.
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
