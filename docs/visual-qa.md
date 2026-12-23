# Visual QA pipeline (Stage 28)

`scripts/screenshots.mjs` launches the built web app in headless Chromium (SwiftShader
WebGL), with `prefers-reduced-motion: reduce` for deterministic frames, and captures:

- every mode in English and Persian: home, builder, reactions, periodic table, states,
  sandbox physics, missions, quiz, gallery, design system, about;
- builder WebGL quality tiers low / medium / high in both languages (with a real
  showcase molecule loaded);
- periodic element detail and the open More menu.

Every PNG is checked to be non-blank (minimum byte size) and uploaded as the `screenshots`
CI artifact together with `screenshots-diff/` and `visual-diff-report.md`.

`scripts/visual-diff.mjs` compares each new screenshot against the committed baseline in
`docs/screenshots/` using `pixelmatch`. Images whose differing pixels exceed **10%** fail
the job and produce a diff PNG artifact for review. New modes/languages without a baseline
are listed as `new baseline` so coverage can expand deliberately, then committed after
review.

The README gallery is updated only from screenshots produced by this CI job (downloaded
from the artifact), never from placeholder or hand-made mockups.

## Stage 31 — light + dark coverage
`scripts/screenshots.mjs` now captures every mode in both languages and both themes:
dark 22 + light 22 mode shots (`*-light.png`) + 6 WebGL tier shots + periodic detail + More menu
(52 PNGs). `visual-diff.mjs` requires every baseline to exist and stay under 10% pixel diff; new
baselines are committed from the CI screenshots artifact only (never hand-made mockups).
