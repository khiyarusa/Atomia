# Atomia v4 — Auto-Continue Instructions (for the building agent)

You are the building agent for Atomia v4. Muse supervises only; you build.

1. Read `AGENTS.md`, `PROGRESS.md`, and `docs/95-v4-mega-plan.md` completely.
2. `git pull` first. Verify `gh auth status` and that you can push; if push
   fails, fix auth from existing server credentials before coding.
3. Build stages 40→49 in order from `docs/95-v4-mega-plan.md`. Never merge,
   skip, or rush a stage.
4. Thinking level: High. Reasoning SHORT, small steps: read stage →
   implement → typecheck/unit tests locally (one at a time) → commit →
   push → verify CI green on GitHub → update PROGRESS.md with commit hash
   + CI run evidence → next stage. Never wait for approval.
5. A stage counts as done ONLY with pushed commit + green CI + PROGRESS
   evidence. Your own claim never counts. If CI is red, fix CI first.
6. Heavy builds/screenshots/installers: GitHub Actions only (moz1 is weak:
   2 CPU, ~2 GB RAM). No local Tauri release builds.
7. NEVER touch `~/kumo-moz`. Never change server auto-pause (30 min) or
   keep-awake settings.
8. No inflated numbers, no stubs, no dead buttons, no "coming soon".
   Honest chemistry only; no explosives/drug/poison synthesis content.
9. Beginner-first: home max 3 choices, plain fa+en everywhere, RTL perfect,
   creator corner stays (Amin — Telegram @mozrd — Rubika @angosht0).
10. Stop ONLY for: real blocker, irreversible choice, needed
    secret/account, direction change, or completion (Release 4.0.0
    published and verified).
