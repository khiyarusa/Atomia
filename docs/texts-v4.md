# Atomia v4 — Texts: human, warm, plain (Stage 46)

## String inventory (enforced by CI)

- `packages/ui/src/i18n.ts` catalog: **> 530 keys**, every key has both `en` and `fa`.
- `packages/ui/src/i18n.test.ts` enforces: non-empty English, non-empty Persian with Persian script,
  identical `{placeholder}` sets on both sides.
- `apps/studio/src/texts-v4.test.tsx` additionally rejects dead phrases (“coming soon”, “lorem
  ipsum”, “TODO”) across the whole catalog and locks in sample human rewrites.
- All data tables (elements, compounds, reactions, missions, indicators, solubility, basics,
  safety) carry fa/en pairs validated by zod schemas and data tests.
- Count reproducible via `node scripts/audit-counts.mjs` (parsed string entries + longest strings).

## Plain-language rewrites in this stage

| Before | After (en) | Why |
| --- | --- | --- |
| “Schematic diagram” | “Simple 2D model” | No unexplained jargon |
| “Stoichiometry & limiting reagent” | “Stoichiometry & limiting reagent (how much forms)” | Plain gloss next to the term |
| “Limiting reagent” | “Limiting reagent (runs out first)” | Explains the idea |
| “Theoretical product” | “Expected product (theory)” | Plainer |
| “Orbital cloud (schematic)” | “Orbital cloud (simplified picture)” | Honest + plain |
| “Period” / “Group” | “Period (row)” / “Group (column)” | Removes table jargon |
| “Electronegativity” | “Electronegativity (electron pull)” | Plain gloss |
| “Atomic radius (pm)” | “Atomic radius (size, pm)” | Plain gloss |
| “Molar mass” | “Molar mass (grams per mole)” | Unit explained in words |
| “Try one of the suggestions above…” | “Nothing is broken — not every pair reacts…” | Reassuring, human |
| “Atoms with free valence slots…” | “Cold atoms slow down and link up…” | Warm, concrete |
| “Phase uses known melting…” | “Phase labels use known melting… simple and honest” | Shorter, friendlier |
| “Something went wrong. Nothing was lost. Try again…” | Explains nothing made was lost, what to press next, and that saved work stays on the device | Error = cause + fix-it |
| “Save failed” / import failures | Explain likely cause and the next action (free space / export JSON / pick a file exported from Atomia) | Error = cause + fix-it |
| “Hydrated” descriptions in warning strings | Retained where needed, with plain glosses in card labels | Honest chemistry |

Persian copy was rewritten alongside each row in natural Persian (not literal translation), and
short mission hints, tour steps, sandbox/quiz/gallery hints were made warmer and more direct.

## Guided hints (dismissed = stays dismissed)

`GuidedHint` (`apps/studio/src/GuidedHint.tsx`) renders one short contextual tip per mode and
persists dismissal in `atomia.hints.v1`:

- Builder: tap atom → Bond mode → second atom; every step undoable.
- Reactions: guess Yes/No before Mix; read the explanation.
- Periodic: switch heatmap for trends; tap a tile to meet the element.
- Quiz: wrong answers wait in Review mistakes.
- Gallery: Compare two molecules; organise into collections.
- Quests: follow a story arc and pass the learning check.
- States: drag past melting/boiling marks and read “Why this phase?”.
- Sandbox: nothing breaks permanently; undo + snapshots.

Every mode now shows a hint banner until the learner dismisses it; the dismiss button is a labelled
≥44 px control and the tip is exposed as `role="note"`.

## Errors: human message + cause + fix-it action

- Global ErrorBoundary: warm fa/en body explaining saved work is safe, with Try again + Reload.
- Invalid molecule card: explains cause (too many bonds) and offers Undo / bond removal.
- Import errors (gallery & experiments) translate parser failure to plain reason + next step.
- Storage failures explain quota/blocked storage and suggest freeing space/exporting JSON.
- Bond failures show a gentle shake + toast with a concrete suggestion (different pair or undo).

## RTL, numbers and formulas audit

- `html[dir]` and computed body direction checked on every screen fa/en × dark/light in CI
  (`scripts/a11y-check.mjs`); `.formula-line`, `.equation`, `.flashcard-front` must compute LTR.
- Chemical formulas/equations and numeric units are wrapped with Unicode LTR isolates; Persian
  numbers go through `formatNumber` (fa-IR digits) — covered by `i18n.test.ts` and UI tests.
- Guided hint banners use flex layout with logical spacing, mirror cleanly in RTL, and were captured
  in the CI screenshot matrix (fa/en × light/dark).

## Beginner proof

Existing CI E2E beginner scenario runs in English and Persian (`scripts/e2e-beginner.mjs`) and the
scripted unit scenarios cover both languages; Stage 48 repeats the full hostile/a11y pass.
