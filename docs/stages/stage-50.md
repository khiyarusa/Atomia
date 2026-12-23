# Stage 50 — Visual truth audit — why does v4 look like dry 2D paper?

Part of Atomia v5 fix update. Read `docs/100-v5-fix-plan.md` and
`docs/101-auto-continue-v5.md` first. Ground rules there are binding.

## Work

- Reproduce exactly what the owner saw: run the shipped v4 build path (not a dev-only route), screenshot every mode fa/en light/dark, commit baseline shots + pixel metrics (distinct colors, luminance gradient, frame diff) in docs/audit-v5.md.
- Root-cause with file:line evidence: is the Three.js renderer mounted in the real screens or bypassed? Silent 2D/canvas fallback? Flat MeshBasicMaterial/no lights? Orthographic camera/no depth? CSS/panel covering canvas? Quality tier defaulting flat on weak GPU? Screenshots in CI taken from a path users never see? List every cause found, ranked.
- Inventory: every screen/mode that is flat/static/paper-like; every false or inflated claim in README/docs/PROGRESS about graphics; real counts via counting script.
- Fix only crashers/data-loss here; the audit is the fix list for 51-55. Delete or correct false graphics claims now.
- Gate: audit pushed, CI green, baseline screenshots + metrics committed. No stage-51 work without a named root cause.

## Done means

Pushed commit on `main` + CI green on that commit + PROGRESS.md entry
with commit hash, CI run evidence, and screenshot evidence if visual.
Your own claim never counts.
