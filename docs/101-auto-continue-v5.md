# Atomia v5 — Auto-Continue Instructions (for the building agent)

You are the building agent for the Atomia v5 FIX update. Muse supervises
only; you build. The owner tested v4 and called it dry 2D paper graphics.
v5 exists to make it a true 3D animated colorful lab, proven by CI
screenshots. If it still looks like paper, you have failed.

1. Read `AGENTS.md`, `PROGRESS.md`, `docs/100-v5-fix-plan.md`, and
   `docs/stages/stage-50.md` … `stage-59.md` completely.
2. Sync first: `git fetch origin`. Local moz1 checkout may be behind
   `origin/main` with dirty release files. Preserve anything unpushed:
   `git stash push -m pre-v5-local` if dirty, then `git pull --ff-only`.
   Verify `gh auth status` and that you can push; fix auth from existing
   server credentials before coding. Never force-push, never lose work.
3. Build stages 50→59 in order. Never merge, skip, or rush a stage.
   Stage 50 (root-cause audit) gates everything: name why v4 looked flat
   before writing renderer code.
4. Thinking level: High. Reasoning SHORT, small steps: read stage →
   implement → typecheck/unit tests locally (one at a time) → commit →
   push → verify CI green on GitHub → update PROGRESS.md with commit
   hash + CI run evidence (+ screenshot artifact for visual stages) →
   next stage. Never wait for approval.
5. A stage counts as done ONLY with pushed commit + green CI + PROGRESS
   evidence. Your own claim never counts. CI red = fix CI first.
6. Heavy builds/screenshots/installers: GitHub Actions only (moz1 weak:
   2 CPU, ~2 GB RAM). No local Tauri release builds.
7. NEVER touch `~/kumo-moz`. Never change server auto-pause (30 min) or
   keep-awake settings.
8. No inflated numbers, no stubs, no dead buttons, no "coming soon", no
   flat/paper fallback pretending to be 3D. Honest chemistry only; no
   explosives/drug/poison synthesis content.
9. Beginner-first: home max 3 choices, plain fa+en, RTL perfect, creator
   corner stays (Amin — Telegram @mozrd — Rubika @angosht0).
10. Rust/WASM only where benchmarked (stage 56); rendering is
    WebGL/Three.js; lowest quality tier is still glossy shaded 3D.
11. Stop ONLY for: real blocker, irreversible choice, needed
    secret/account, direction change, or completion (Release 5.0.0
    published and verified).
