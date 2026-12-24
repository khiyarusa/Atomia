# Atomia v6 — Chemistry depth (Stage 65), honest and hand-authored

All counts below are asserted by tests and reproducible via `node scripts/audit-counts.mjs`
(wired into CI quality). No generated filler, no invented names/properties, no quantum claims.

## Counts after Stage 65

| Dataset | v5 | v6 Stage 65 | Notes |
| --- | ---: | ---: | --- |
| Elements | 118 | **118** | unchanged; missing measured values still `null` → "Not listed" |
| Compounds | 77 | **85** (+8) | every entry hand-authored with fa/en name, properties (or "Not listed"), uses, hazards, funFact, sourceNote |
| Reactions | 74 | **82** (+8) | every equation verified by `balanceEquation` + independent atom-count check in tests |
| Missions | 19 | **19** | unchanged in this stage; deepening in stage 66 |
| Everyday bridges | 0 | **15** | linked to real compound ids, tested to exist |

## New hand-authored compounds (8)

1. **Propane** — `CCC` (structure) — camping gas; flammable gas safety note.
2. **Butane** — `CCCC` (structure) — lighters; asphyxiant/flammable note.
3. **Urea** — `NC(=O)N` (structure) — fertiliser/urine; historical 1828 note.
4. **Glycerol** — `OCC(O)CO` (structure) — moisturisers/soap; low hazard.
5. **Ethylene glycol** — `OCCO` (structure) — antifreeze; toxic-if-swallowed warning, no misuse instructions.
6. **Potassium iodide** — `KI` (formula-hand-authored) — iodised salt/medical; formula-only badge honest.
7. **Sodium nitrate** — `NaNO3` (formula-hand-authored) — fertiliser/preservative; oxidiser & waterway note.
8. **Hydrogen bromide** — `HBr` (formula-hand-authored) — fume-hood corrosive gas note.

All structured entries pass formal-charge = 0 and valence limits in `compounds.test.ts`; formula-only entries
are explicitly recognised by formula only ("structure not verified" badge) and never given fake 3D geometry claims.

## New hand-authored reactions (8)

- Iron glows in chlorine → `FeCl3` (halogen, fume-hood safety, brown smoke observation).
- Butane combustion → `CO2` + `H2O` (combustion, incomplete-burning CO warning).
- Carbon monoxide burns → `CO2` (combustion, odourless toxic note).
- Chlorine displaces iodine from `KI` → `KCl` + `I2` (displacement, brown-purple colour).
- Heating `KNO3` → `KNO2` + `O2` (decomposition, endothermic, glowing splint test).
- `HBr` + `NaOH` → `NaBr` + `H2O` (neutralisation, corrosive handling note).
- `CuCl2` + `NaOH` → `Cu(OH)2` + `NaCl` (precipitation, pale blue gel).
- `NH4Cl` + `Ca(OH)2` → `CaCl2` + `NH3` + `H2O` (gas evolution, endothermic, fume-hood safety, litmus test).

Propane combustion already existed in the curated list from v4, so it was not duplicated (dedupe by equation is tested).

## Everyday chemistry bridges (`packages/data/src/everyday.ts`)

15 bridge cards (water, table salt, CO2, glucose, baking soda, vinegar/acetic acid, rust/iron(III) oxide,
ethanol, hydrogen peroxide, chalk/calcium carbonate, caffeine, aspirin, urea, bleach, copper sulfate) each:
- references a real curated compound id (test asserts existence & uniqueness),
- has fa/en "where you see it" and a concrete next step,
- surfaces in Builder's compound card with "Try it in Missions" / "Check Gallery" shortcuts when navigation is available.

## Explanation engine (`apps/studio/src/explain.ts`)

Rule-based plain fa/en sentences generated from real `checkValence`, `formulaOfGraph`, `netFormalCharge` and the
curated `recognizeCompound` result via i18n templates:
- empty stage prompt,
- over-valence count ("N atoms have more bonds than their normal valence allows"),
- under-valence ("within limit but waiting for bonds"),
- structure-matched curated compound (with source note mention),
- formula-only match (lists possible compounds, says the shape is not verified yet),
- unknown structure (states formula and that no invented name/properties are given),
- non-zero net formal charge explanation with the +/− halo legend.
Tests cover water (curated), over-valence OH3, formula-only methane, unknown XeF, charged Na+ and Persian output.

## Search & deep links

Command palette now searches elements (deep-link into 3D element card), compounds (open in Builder) and curated
reactions (name/equation, fa/en; deep-link into Reactions Lab with the reactant pair auto-mixed). Also rooms,
settings, help, tour, theme/language actions; subsequence fuzzy matching with deterministic scoring tested.

## Import/export

Gallery/molecule JSON export now writes `schemaVersion: 3` (plus `version: 3`), entries carry `schemaVersion`;
`parseGalleryJson` still accepts legacy v1/v2/array files, validates graphs/bonds/charges/collections, rejects
files from a future schema version with a clear error, and the UI surfaces friendly localized errors.
