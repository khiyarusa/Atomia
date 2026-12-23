# Atomia v5 — FIX Update: True 3D Animated Colorful Lab (Stages 50–59)

> Owner verdict after hands-on testing v4 (2026-12-23): **"dry 2D paper
> graphics"** — flat, lifeless, not the glossy animated 3D lab that was
> ordered since v1. This is a FIX update, not a feature update. v5 is done
> only when a human opening the app immediately sees a **true 3D, animated,
> colorful, glossy laboratory** — and CI screenshots prove it with pixel
> evidence, not claims. If it still looks like paper, v5 has failed,
> regardless of test counts.

## 0. Ground rules (non-negotiable)

1. **Evidence, not claims.** A stage is done ONLY with: commit pushed to
   `main` on khiyarusa/Atomia (public repo) + CI green on that commit +
   PROGRESS.md entry with commit hash + CI run link/ID + screenshot
   artifact evidence where the stage is visual. Never trust your own
   summary; verify from GitHub.
2. **The paper look is the bug.** Flat circles, flat fills, 2D-canvas
   drawings, static diagrams, or a 3D renderer that exists in code but is
   not what the user actually sees = defect. Find why v4 looked dry
   (renderer not mounted, silent 2D fallback, flat materials, no lighting,
   orthographic/no-depth camera, CSS covering canvas, quality tier
   defaulting to flat, screenshots taken of a different path than the real
   app, etc.) and fix the root cause. Deleting/faking around it is failure.
3. **No inflated numbers, no stubs, no dead buttons, no "coming soon".**
   Every count reproducible by a committed counting script.
4. **Honest chemistry.** Valence/bonds + curated data only; no quantum
   claims; no explosives/drug/poison synthesis content; hazards are
   safety information only.
5. **Beginner-first.** Home max 3 big choices; plain fa+en everywhere;
   RTL perfect; zero unexplained jargon; a zero-knowledge beginner builds
   water, sees it recognized in 3D, runs one reaction, finishes one
   mission, unaided, in <5 minutes.
6. **Alive AND light.** Animation everywhere it teaches or delights, and
   smooth on weak systems (integrated GPU, 2 cores, ~2 GB RAM class).
   Adaptive quality degrades effects, never back to flat paper: the lowest
   tier is still shaded 3D spheres with lighting and depth.
7. **Machine limits (moz1).** Heavy builds/screenshots/installers on
   GitHub Actions ONLY. Locally: typecheck + unit tests, one at a time.
   NEVER touch `~/kumo-moz`. Never change auto-pause (30 min) or
   keep-awake settings.
8. **Anti-overthinking.** Thinking High, reasoning short, small steps:
   read stage → implement → test → commit → push → verify CI → next.
   Stuck >a few minutes: record in PROGRESS.md, move on, return stage 58.
9. **Creator corner** stays: Amin — Telegram @mozrd — Rubika @angosht0.
10. **Rust/fast where suitable — measured, not theater.** Use Rust (Tauri
    commands) and/or Rust→WASM for genuinely hot loops (particle physics,
    layout/force simulation, bond solving) ONLY with a before/after
    benchmark committed in `docs/perf-v5.md`. If TS with instancing/pooling
    already meets budget, say so with numbers; do not rewrite for show.
    Rendering stays WebGL/Three.js; never block first paint on WASM load.

## 1. What "done" means for v5 (all evidenced)

- First screen already alive: a glossy 3D molecule (e.g. water/caffeine)
  slowly rotating with specular highlights, soft shadow, colorful lab
  backdrop — before any click. Home still max 3 choices over/around it.
- Every molecule view in every mode is the same true-3D scene: shaded
  spheres (clearcoat/gloss), cylinder bonds (single/double/triple visibly
  different), depth, perspective, orbit/zoom with inertia, focus/reset.
- Atoms breathe/wobble (temperature-scaled), bonds stretch with spring
  physics, snap-in pop + glow pulse, break-apart particles, invalid bond
  gentle shake + human fa/en hint.
- Reactions visibly bubble/fizz/steam/precipitate/glow with color-change
  waves, rate tied to reaction rate; temperature/pressure visibly change
  particle motion and color.
- Colorful, lively UI: element-true colors, glass floating panels over
  the canvas, springy purposeful transitions, light+dark lab themes;
  reduced-motion = still glossy 3D, just calm (never flat).
- Weak-system budgets measured and enforced in CI (see §3); lowest tier
  still looks intentional and 3D.
- CI screenshot proof with pixel assertions (stage 57) on every visual
  stage; README fa/en screenshots are those CI shots of the real app.
- Release 5.0.0 published: tag `v5.0.0`, GitHub Release, Windows
  (exe+msi), Linux (deb/AppImage/rpm), macOS (dmg) from CI, notes fa/en,
  CHANGELOG, real counts.

## 2. Stages (detail files in docs/stages/stage-50.md … stage-59.md)

- **50 — Visual truth audit:** reproduce the dry-paper look, root-cause it
  with evidence, baseline screenshots + pixel metrics, kill false claims.
- **51 — True 3D core:** Three.js scene as the default everywhere a
  molecule appears; glossy PBR spheres, environment+key/rim lighting,
  ACES tone mapping, soft shadows, perspective camera, instancing.
- **52 — Animated atoms & bonds:** spring bonds, snap/break effects,
  idle life, electron shells (tier-gated), valence feedback in 3D.
- **53 — Particles & living reactions:** pooled GPU particles; bubbles,
  steam, precipitate, glow, fizz, color waves; states-lab motion/color.
- **54 — Lively colorful UI & lab environment:** backdrop/bench/glass
  sheen, floating panels, hero 3D home, spring UI motion, fa/en RTL.
- **55 — All 8 modes in 3D:** builder, reactions, periodic table (3D
  preview), missions, quiz, gallery, sandbox physics, states T/P —
  each integrated + screenshot-proven; no mode left flat.
- **56 — Weak-system optimization + Rust/WASM where measured:** tiers,
  DPR caps, LOD, draw-call/frame budgets, benchmarked hot-loop speedup.
- **57 — Screenshot proof in CI:** deterministic Playwright WebGL scenes,
  pixel assertions that FAIL on flat/paper output, artifacts, README.
- **58 — Bug sweep, a11y, beginner test:** hostile pass, keyboard orbit,
  screen-reader narration, reduced-motion, colorblind-safe, fa/en parity.
- **59 — Release 5.0.0:** versions, changelog, installers, release notes,
  final visual evidence pack, verify published assets.

## 3. Performance budgets (enforced in CI, weak profile)

- Initial JS gzip < 1.5 MB (Three.js chunk lazy-loaded with the lab, but
  home hero must not wait >1 s on weak profile; show glossy skeleton,
  never flat placeholder art).
- Frame time p95: ≤16.7 ms mid tier, ≤33 ms weak tier in heaviest scene
  (sandbox, 300 atoms) measured in CI perf harness; draw calls ≤60 for a
  molecule scene (instancing), ≤120 heaviest scene.
- DPR cap: weak 1.0, mid 1.5, high 2.0. Particles pooled, zero per-frame
  allocation in render loop (assert via code review checklist in perf doc).
- Memory: no growth over 5-minute soak scene in CI harness (leak = fail).
- Startup to interactive home <2.5 s weak profile in CI harness.

## 4. Visual acceptance (the anti-paper test)

A screenshot passes only if pixel analysis shows: (a) ≥40 distinct colors
in the molecule region, (b) luminance gradient across a sphere (specular
highlight + shaded side — flat fill fails), (c) depth cue: overlapping
atoms with occlusion/shadow present, (d) two frames 500 ms apart differ
(animation alive; reduced-motion scene exempt, checked separately),
(e) background is a lab scene/gradient, not plain paper white. Thresholds
live in the committed screenshot script; weakening them to pass = defect.

## 5. Stop conditions

Stop ONLY for: real blocker, irreversible choice, needed secret/account,
direction change, or completion (Release 5.0.0 published + verified).
