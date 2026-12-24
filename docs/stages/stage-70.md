# Stage 70 — Truth audit v7 — measure the plainness

Skills/tools: stage-runner, bug-hunter, test-engineer, performance-optimizer, docs-examples-writer (stage-runner always; plan §13).
Read first: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md`, this file.

Context: Plan §0, §3.1, §5, §8, §9, §15. No scene work yet: evidence first, so v7 fixes the real thing and stage 75 thresholds calibrate from numbers, not taste.

## Tasks

- [ ] Reproduce Amin's complaint: capture every current hero scene (home, builder, periodic, periodic detail, reactions, states, sandbox, gallery, quests/quiz, About) fa/en x light/dark at current default tier; commit captures under docs/reports/v7-audit/ with a contact sheet.
- [ ] Scene census per hero scene (plan §3.1 table): atoms, elements, bonds by order, labels, particle systems+counts, props, lights, environment present?, animation present? Record in docs/audit-v7.md; mark every census row pass/fail.
- [ ] Pixel metrics per current screenshot (plan §5.2 metric set) computed by a committed script (scripts/ or tools/); record table in audit-v7.md; note which floors v6 already fails — that gap is the v7 target.
- [ ] Renderer capability spike: PBR materials, environment lighting, shadows, instancing, post-processing (bloom/DOF), label options (sprite vs DOM), current draw calls/frame times per hero scene. Evidence, not assumptions; record what exists, what is missing, what must be built in stage 71.
- [ ] Vertical-text inventory: every screen x fa/en x RTL/LTR x 3 window sizes x 200% text scale; screenshot + DOM geometry for each instance found; if none reproduce, say so plainly with the matrix evidence.
- [ ] Copy inventory: count AI-marketing phrases (plan §9 purge list, en+fa) in app strings, README fa/en, release notes; list files/lines in audit-v7.md.
- [ ] Creator corner: record exactly what About/README currently show (Amin, Telegram @mozrd, Rubika @angosht0 present or not).
- [ ] Beginner census: primary choices per default state (plan §7.3 method); record counts >3.
- [ ] Perf baselines on throttled profile (plan §11 table): cold start, idle RAM/CPU, frame p95 per hero scene/tier, draw calls, bundle/installer size.
- [ ] Save/migration fixtures: collect or fabricate v1-v6 save fixtures for stage 77 round-trip tests; record formats.
- [ ] Write docs/audit-v7.md (all tables above) + PROGRESS entry; update docs/visual-qa.md pointer to plan §5.

## Acceptance

- [ ] audit-v7.md tables complete; contact sheet committed; metrics script runs in CI (report-only this stage, gates lock in stage 75).
- [ ] Every plan §15 unknown answered with evidence or an explicit 'could not determine because...' note.
- [ ] CI green; PROGRESS evidence with SHA + CI links + real counts.

## Evidence for PROGRESS

- Pushed commit SHA on `main` + green CI run links (real test counts).
- Screenshot paths + manifest metrics + census numbers for scenes touched.
- Measured numbers this stage promises (budgets/census/counts), honestly labelled if unmeasured.
- §5.4 visual checklist sign-off for captures this stage produces.

Truth rule (plan §14): done only with pushed commit + green CI +
PROGRESS evidence. Fix red CI first. Stuck >30min: note it, move on,
return later. Never force-push, never touch kumo-moz or server
auto-pause settings, never disturb other agents.
