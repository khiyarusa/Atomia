# Atomia v3 — Beginner usability proof (Stage 38)

Scripted zero-knowledge scenario (also executed in CI job `e2e` against the production build, in
English and Persian):
install/open → build water (O + 2 H, two bonds) → see the recognized Water/آب card with structure
match → save to gallery → mix H2 + O2 and read `2H2 + O2 → 2H2O` → tick the first mission steps,
answer its learning check, finish and collect a star → reveal a flashcard and rate it.

## Friction points found & fixed in v3 (not merely listed)

| Friction found | Fix shipped |
| --- | --- |
| Building water in a different atom/bond order was not recognized by structure (hash depended on bond endpoint order) | Canonical hash now endpoint-sorted; E2E completes water via keyboard selects and unit test reverses bonds |
| Formula-only recognition could silently pick one isomer | All formula matches returned; card names every candidate and says the formula cannot distinguish them |
| Unmatched pair in Reactions Lab showed a hidden single-reactant decomposition | Removed fallback; plain "No curated reaction" card with suggestions |
| No way to undo a wrong bond, edit its order, or change charge | Existing-bond order/removal editor, charge buttons (−2…+2) with undo/redo |
| Quests could not be reset on a device | Confirm-dialog Reset progress control |
| Persian UI showed ASCII digits in quiz/quests/mass/import counts | `formatNumber` everywhere + LTR isolation for units/formulas |
| Light theme had a black WebGL canvas (bloom composer) | Bloom composer bypassed in light theme; 52+ screenshots cover both themes |
| No feedback before mixing reactants (guess-and-check) | Predict-first control (Yes/No) with kind feedback |
| Mobile/weak-touch controls were ~30px tall | All interactive controls ≥44px touch targets, checked in CI a11y job |
| Periodic detail lost keyboard context and had no h1 | Focus moves to the element h1 and returns to the tile on close; h1 restored |
| WebGL failure/context loss crashed the builder | Plain fa/en message + working 2D schematic + Try 3D again |
| Corrupt saved data / full storage crashed modes | Sanitizers and quota-safe storage wrappers |
| Screen readers did not hear reaction outcomes/phase/goal changes | Dedicated fa/en narration live regions on those updates |

## Verification
- CI `e2e` job: beginner scenario PASS (en + fa) against production build (`scripts/e2e-beginner.mjs`).
- CI `e2e` job: accessibility checks PASS across 48 screens, controls named/labelled, one h1, skip
  link, RTL dir, ≥44px targets (`scripts/a11y-check.mjs`).
- Unit scripted scenarios remain in `apps/studio/src/scenarios.test.ts` for both languages.
