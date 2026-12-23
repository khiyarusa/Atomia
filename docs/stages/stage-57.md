# Stage 57 — Screenshot proof in CI — pixel assertions that fail on paper

Part of Atomia v5 fix update. Read `docs/100-v5-fix-plan.md` and
`docs/101-auto-continue-v5.md` first. Ground rules there are binding.

## Work

- Playwright + headless WebGL (SwiftShader) deterministic scenes: fixed seed/camera/time-step, seeded molecules (water, caffeine, reaction mid-fizz, sandbox, states hot vs cold), fa/en, light/dark, weak+mid tiers.
- Pixel assertions per plan section 4: distinct colors, sphere luminance gradient (specular+shade), occlusion/shadow depth cue, 500ms frame diff (alive), non-paper background. Thresholds committed; a flat render MUST fail (prove it: include a deliberate flat fixture test that fails the assertions).
- Artifacts uploaded every CI run; README.md/README.fa.md screenshots replaced with these real CI shots; docs/screenshots refreshed by CI job, not hand-picked.
- Visual regression: baseline diff with tolerance; intentional visual changes update baselines in the same PR/commit with explanation in PROGRESS.md.
- Gate: screenshot job green on main, artifacts linked in PROGRESS.md, flat-fixture negative test passes (i.e. assertions catch paper); CI green.

## Done means

Pushed commit on `main` + CI green on that commit + PROGRESS.md entry
with commit hash, CI run evidence, and screenshot evidence if visual.
Your own claim never counts.
