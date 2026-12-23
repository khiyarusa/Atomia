# Stage 58 — Bug sweep, accessibility, beginner test

Part of Atomia v5 fix update. Read `docs/100-v5-fix-plan.md` and
`docs/101-auto-continue-v5.md` first. Ground rules there are binding.

## Work

- Hostile pass: every mode/button/string fa/en, resize/rotate, context loss, rapid clicking, huge molecule, empty states, offline, corrupted save import; fix all found, list in docs/bug-sweep-v5.md.
- A11y: full keyboard path incl. keyboard orbit/zoom and atom selection, screen-reader narration of molecule/reaction changes (aria-live), WCAG AA contrast, colorblind-safe signals (never color-alone), scalable text, reduced-motion calm 3D.
- Beginner test script (automated where possible + checklist): zero-knowledge path build water -> recognized -> reaction -> mission -> save, fa and en, <5 min, no dead ends.
- Texts: friendly human fa/en, short, zero unexplained jargon; i18n parity test green.
- Gate: bug-sweep doc pushed, a11y checks green in CI, beginner script passes, CI green.

## Done means

Pushed commit on `main` + CI green on that commit + PROGRESS.md entry
with commit hash, CI run evidence, and screenshot evidence if visual.
Your own claim never counts.
