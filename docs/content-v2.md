# Atomia v2 — Curated Chemistry Content (Stage 23)

Stage 23 removes every loop-generated compound and reaction from v1 and replaces them
with hand-authored, sourced entries. Quality over quantity.

## Exact published counts

| Dataset | v1 (audited) | v2 curated | Notes |
| --- | ---: | ---: | --- |
| Elements | 118 | 118 | unchanged periodic data |
| Compounds | 933 (149 curated + 784 template) | **62** | every entry has fa/en name, properties/uses/hazards, fun fact and `sourceNote` |
| Reactions | 331 (60 authored + 271 template) | **62** | every entry has fa/en name, conditions, observations, explanation, safety, `sourceNote`; atom balance verified |
| Quests | 138 template | **17** hand-designed missions in 6 chains | story, hints, rewards, learning checks |

## Curation rules applied

1. Every compound is a real substance with an honest bilingual name, category, fun fact
   and source note. Formula-only ionic salts do not pretend to have a 3D bond graph;
   molecules with SMILES have a real valence-checked graph.
2. Every reaction was chosen for teaching value (combustion, Haber process, neutralisation,
   gas tests, displacement, precipitation, thermite, fermentation, photosynthesis...).
   Equations are re-balanced by `@atomia/chem`'s balancer and independently checked for
   atom balance in tests.
3. No auto-generation loops remain for compounds or reactions. Tests assert exact counts,
   `curation === "curated"` and presence of both languages in every `sourceNote`.
4. Source notes describe the reference class (standard educational chemistry values,
   PubChem / CRC Handbook style, rounded for learning) without inventing specific IDs.
5. Charge balance: `netFormalCharge(graph)` is checked to be zero for every compound and
   `chargesConserved` is unit-tested in `@atomia/chem`.

## Validation gates (green in CI)

- `packages/data/src/compounds.test.ts`: schema, unique ids, 62 exact, source notes,
  formal charge 0, valence within element limits.
- `packages/data/src/reactions.test.ts`: schema, 62 exact, names/sources, balancer
  round-trip, independent atom balance, lookup order independence.
- `packages/chem/src/chem.test.ts`: charge balance helpers.
- `packages/data/src/content.test.ts`: published counts cannot drift.
