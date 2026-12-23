# Atomia v2 — Deep Audit (Stage 20)

Honest audit of the v1 codebase as shipped at `1d6e58a`. Numbers below are the real
runtime counts of the exported arrays (also asserted by `packages/data/src/content.test.ts`).

## Real vs generated content

| Dataset | Real count | Hand-authored / curated | Template-generated | Honest verdict |
| --- | ---: | ---: | ---: | --- |
| Elements | 118 | 118 names/symbols/masses/shells; 27 hand-written fun facts; 118 property rows | 91 auto-written fun-fact sentences | Complete for learning; fun facts need more hand-written coverage over time. |
| Compounds | 933 | 149 individually authored entries (25 base molecules, 20 amino acids, 52 formula entries, 26 SMILES entries, 26 household substances) | 784 (157 homolog loop entries + 627 ionic-salt cross-product) | Inflated. The 627 salts are formula-only (no bonds), most have placeholder fun facts. **Labeled `curation: "template"` and replaced in Stage 23.** |
| Reactions | 331 | 60 individually authored reactions | 271 expanded from 14 reaction matrices | Inflated by pattern expansion. Every equation is genuinely atom-balanced, but many share generic observations. **Labeled `curation: "template"` and replaced in Stage 23.** |
| Quests / missions | 140 | 0 | 140 from 6 loop templates + bonus loops | Inflated and repetitive; no story or learning checks. **Labeled `curation: "template"` and replaced in Stage 25.** |

All datasets now carry an explicit `curation` field (`"curated" | "template"`), and
`sourceNote` is supported on compounds/reactions so Stage 23 can attach provenance.

## Stub / shallow-mode risks

- **Modes:** every mode is 77–233 lines. Builder is the deepest; States and Quiz are thin.
- **No redo** in the builder store (undo only), no per-mode progress beyond quests.
- **Share** exists only for gallery JSON/PNG; reactions/build/quests cannot be shared.
- **Periodic table detail** has no quiz/progress, and only CSS orbit rings (no WebGL).
- **Sandbox** is 2D canvas with O(n²) pair loop and no quality scaling.
- **About / limits** is honest (good) but mode depth is not.

## Graphics & performance hotspots

1. `renderer.ts`: one sprite draw call **per atom label** (breaks the <60 draw-call budget
   for large molecules); no ambient particles despite the `particleMax` profile field;
   `bloom` profile flag is declared but unimplemented; no electron-shell/orbital layer.
2. Renderer builds a full `PMREMGenerator` + `RoomEnvironment` on every mount; acceptable
   once per canvas but duplicated whenever modes mount/unmount.
3. All modes, Three.js and all datasets are eagerly imported in `App.tsx` — initial JS
   includes every mode and the complete 933-compound / 331-reaction arrays.
4. CSS orbit animation in Periodic Explorer runs continuously; no reduced-motion guard
   on those individual rings (global media query exists).
5. Sandbox `stepSandbox` calls `particles.find` inside bond loops and `hasBond`/`bondCount`
   linearly inside the pair loop (O(n²·bonds)).

## UI clutter

- Builder sidebar stacks 6 cards; advanced controls are collapsed (good) but the compound
  card duplicates title, badge, formula and category above the primary action.
- Repeated hint paragraphs in Sandbox/States side panels compete with controls.
- Design tokens exist but no component gallery, so visual regressions are only caught
  later (Stage 28 adds automated screenshots).
- Home is still exactly 3 big doors + optional Continue/tour (meets beginner-first rule).

## Stage 20 actions taken

1. Added `curation` metadata to compounds, reactions, experiments (schema defaults).
2. Labeled all generated loops/bonus entries as `"template"`; hand-authored entries `"curated"`.
3. Published real counts in README / README.fa (no marketing inflation).
4. Recorded this audit as the baseline for Stages 21–29.

## Counts verification

`packages/data/src/content.test.ts` asserts the exact counts above (118 / 933 / 331 / 140)
and that generated entries are labeled `template`, so the numbers in README cannot drift.

## v2 progress log
- Stage 23 replaced all template compounds/reactions: curated counts are now 62 compounds
  and 62 reactions (see `docs/content-v2.md`). Quests replacement lands in Stage 25.
