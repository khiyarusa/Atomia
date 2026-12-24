# Atomia v6 — Bilingual copy pass (fa + en)

- Every new v6 UI string lives in `packages/ui/src/i18n.ts` with en + fa; `scripts/audit-counts.mjs`
  reports the parsed catalog (≥760 keys) and `i18n-v6.test.ts` asserts parity, Persian script, no literal
  placeholders/aria-labels, no hard-coded experiment name, no TODO/FIXME in shipped source.
- New copy kept plain and warm: "Bond happiness" instead of valence jargon in the builder meter, plain
  explanations for "structural formula vs structure not verified", "Visual cue only — no invented heat
  numbers", "Approximate values from the idealized 3D layout — not lab-measured geometry".
- Jargon glossed on first use: stoichiometry/limiting reagent (existing), electronegativity = electron
  pull, valence = what an atom can hold, pH scale, VSEPR = idealized learning shape, battery saver =
  identical chemistry with fewer effects.
- Errors state cause + next step (invalid bond hint, storage full/blocked save, import older/newer schema,
  experiment import reasons, atom cap message, offline/update banners); no blame language.
- Persian numbers use localized digits via `formatNumber`; formulas/equations stay LTR-isolated; new
  logical CSS properties for ticks/markers in RTL.
