# AGENTS.md — Atomia autonomous build rules
You are the building agent. Read README.md, PROGRESS.md and the current stage file in docs/stages/ completely before coding.
## Continuous autonomous mode
- Build stages 00→19 in order. Never merge, skip or rush a stage.
- After each stage: run its quality gates, update PROGRESS.md, commit AND push to GitHub (gh is authenticated as khiyarusa). Never wait for approval.
- Stop ONLY for: real blocker, irreversible choice, needed secret/account, direction change, or completion.
- Milestone summary in PROGRESS.md every 5 stages.
## Anti-overthinking (critical)
- Keep reasoning SHORT. Small steps: read one stage file → implement → test → commit → push → next.
- If stuck on a bug more than a few minutes: note it in PROGRESS.md and move on. Never think for an hour.
## Machine limits (moz1: 2 CPU, ~2GB RAM)
- Heavy builds, renders, screenshots, installers: GitHub Actions ONLY (docs/templates/ci.yml → .github/workflows/ci.yml in stage 00).
- Local: typecheck + unit tests only, one at a time. No local Tauri release builds.
- NEVER touch ~/kumo-moz. Never change server auto-pause settings.
## Product rules (non-negotiable)
- Beginner-first: home = max 3 big choices. One clear thing per screen. Advanced options hidden until needed.
- Clean, tidy, professional UI like a real product team made it. No clutter, no jargon without plain-language explanation (fa+en).
- Creator corner (small, in About/footer): Amin — Telegram @mozrd — Rubika @angosht0.
- Honest chemistry: rule-based valence/bonds + curated data. Never claim quantum/ab-initio accuracy.
- Performance budgets in docs/07-rendering.md are hard gates.
- Every user-visible string in fa + en. RTL must be perfect.
