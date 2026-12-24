# Auto-continue v6 — Atomia stages 60-69

Start ONLY after v5 verified complete (stages 50-59 pushed + CI green + PROGRESS + Release 5.x) AND docs/110-v6-mega-plan.md + stage-60..69 merged to main. If v5 not verified, do not start; report blocker.

## Rules
- Building agent does ALL programming. Muse only writes docs/supervises. Never ask Muse to code.
- Thinking level: High. Model: tokenrouter-free/deepseek-v4.1-flash-1214-free#high.
- Heavy builds/tests/screenshots/installers run on GitHub Actions, never heavy local builds on moz1 (weak box, shared with Pythonia agent).
- NEVER touch ~/kumo-moz. NEVER change autoPauseMin (stays 30). Do not disturb the Pythonia agent/processes on moz1.
- A stage is DONE only with: pushed commit on main + green CI for that commit + PROGRESS.md evidence line (stage, commit SHA, CI run link/id, test count, screenshot/perf artifact names). Agent claims alone count for nothing.
- One stage = at least one focused commit. Do not batch stages. Do not skip ahead. Do not start stage N+1 while stage N CI is red.
- If CI is red: fix forward on main with small commits, read the actual failing log, never disable/skip/weaken a test to go green, never lower a perf/screenshot threshold without documenting measured evidence in PROGRESS.md.
- Honest chemistry only: valence/bond rules + hand-authored known compounds/reactions database. NO quantum claims, NO invented compounds presented as real, NO auto-generated filler counts. Unknown = say unknown in plain language.
- No inflated numbers: every count in UI/README/PROGRESS (compounds, reactions, missions, quizzes, elements) must be computed from real data or hand-verified, with a test asserting it.
- Spacious and uncluttered beats feature-dense: if a screen needs explaining, simplify the screen. Max 3 primary choices on home; advanced controls hidden until needed (progressive disclosure), never deleted power.
- Lively animated UI everywhere it helps understanding or delight: purposeful motion, 150-400ms UI transitions, spring physics for atoms/bonds, animated state changes. Motion must respect prefers-reduced-motion and a weak-system tier that reduces particles/effects, never core clarity.
- Colorful true 3D lab: glossy instanced WebGL atoms/bonds/glassware, soft shadows, depth, lighting. No crude flat canvas circles as the main lab. Adaptive quality tiers for weak systems are mandatory, not optional.
- Persian (fa, full RTL) + English (en, LTR) complete parity: every string through i18n, no hard-coded UI text, numbers/dates localized, chemistry symbols/formulas stay LTR-isolated inside RTL text.
- Accessibility is a gate, not polish: full keyboard path, visible focus, screen-reader narration of lab state, contrast AA, color never the only signal (shape/label/pattern too).
- Creator corner must remain: Amin, Telegram @mozrd, Rubika @angosht0.
- Do not break saved data: migrate/version any persisted state, test loading v5 saves, never silently wipe user creations/gallery.
- Security/privacy: no new network calls, no telemetry, no secrets in repo, no eval of user content, sanitize imported/shared files.

## Loop
1. Read docs/110-v6-mega-plan.md fully, then current stage file docs/stages/stage-NN.md fully.
2. Check PROGRESS.md + git log + CI: determine first incomplete stage (60-69). Never trust claims without pushed SHA + green CI.
3. Implement that stage completely, small commits, heavy work on GitHub Actions.
4. Push, wait CI, fix red forward, update PROGRESS with evidence, then immediately continue to next stage without waiting for user.
5. After stage 69 + Release 6.0.0 (or documented owner signing blocker): write final PROGRESS summary and stop; notify supervisor.

## Supervisor/watch contract
- Watch checks server session (moz1, ~/Atomia, ~/atomia-v5-agent.log or v6 log) + GitHub main/CI every 15 minutes.
- Dead/idle/stuck-thinking >20min agent: interrupt, restart/continue High (tokenrouter-free/deepseek-v4.1-flash-1214-free#high) with short anti-overthinking prompt pointing here.
- Never change autoPauseMin (30), never touch ~/kumo-moz, never disturb Pythonia agent on moz1.
- Silent unless: v6 complete, or unfixable blocker (secret/account/decision).

## Anti-overthinking prompt (supervisor sends verbatim if stuck)
> Think briefly. Take the smallest next step now. Read docs/111-auto-continue-v6.md and the current stage file, do one task, commit, push, check CI. Skip any bug you are circling and note it in PROGRESS. Stage done only with pushed commit + green CI + PROGRESS evidence.
## Stage-by-stage continuation table

- Stage 60: read docs/stages/stage-60.md fully -> implement -> tests/screenshots/perf on CI -> push -> CI green -> PROGRESS evidence -> next stage immediately. If CI red: fix forward, never weaken gates silently.
- Stage 61: read docs/stages/stage-61.md fully -> implement -> tests/screenshots/perf on CI -> push -> CI green -> PROGRESS evidence -> next stage immediately. If CI red: fix forward, never weaken gates silently.
- Stage 62: read docs/stages/stage-62.md fully -> implement -> tests/screenshots/perf on CI -> push -> CI green -> PROGRESS evidence -> next stage immediately. If CI red: fix forward, never weaken gates silently.
- Stage 63: read docs/stages/stage-63.md fully -> implement -> tests/screenshots/perf on CI -> push -> CI green -> PROGRESS evidence -> next stage immediately. If CI red: fix forward, never weaken gates silently.
- Stage 64: read docs/stages/stage-64.md fully -> implement -> tests/screenshots/perf on CI -> push -> CI green -> PROGRESS evidence -> next stage immediately. If CI red: fix forward, never weaken gates silently.
- Stage 65: read docs/stages/stage-65.md fully -> implement -> tests/screenshots/perf on CI -> push -> CI green -> PROGRESS evidence -> next stage immediately. If CI red: fix forward, never weaken gates silently.
- Stage 66: read docs/stages/stage-66.md fully -> implement -> tests/screenshots/perf on CI -> push -> CI green -> PROGRESS evidence -> next stage immediately. If CI red: fix forward, never weaken gates silently.
- Stage 67: read docs/stages/stage-67.md fully -> implement -> tests/screenshots/perf on CI -> push -> CI green -> PROGRESS evidence -> next stage immediately. If CI red: fix forward, never weaken gates silently.
- Stage 68: read docs/stages/stage-68.md fully -> implement -> tests/screenshots/perf on CI -> push -> CI green -> PROGRESS evidence -> next stage immediately. If CI red: fix forward, never weaken gates silently.
- Stage 69: read docs/stages/stage-69.md fully -> implement -> tests/screenshots/perf on CI -> push -> CI green -> PROGRESS evidence -> next stage immediately. If CI red: fix forward, never weaken gates silently.

## Blocker protocol

- Needed secret/signing cert: document exact secret name + owner action in PROGRESS, continue all non-blocked work, unsigned artifacts linked.
- Model/connection drop: supervisor restarts High session; resume from PROGRESS+git+CI truth, not memory.
- CI infra failure: retry once, then document run id + error, continue local-light work that does not need heavy CI.
- Ambiguous product choice: pick simplest beginner-friendly option, document decision + rationale in docs/ui-decisions.md, keep moving.
- Data cannot be verified honestly: drop the entry, note it, never invent.
