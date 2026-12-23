# Atomia v4 — Modes depth, progression & delight (Stage 45)

## One genuinely new capability per mode

| Mode | New capability (Stage 45) |
| --- | --- |
| Molecule Builder | Geometry insight: `moleculeGeometry()` labels the idealized VSEPR-inspired shape around the busiest atom (linear, bent, trigonal planar/pyramidal, tetrahedral, octahedral) with an honest teaching-guide note. |
| Reactions Lab | Browsable reaction catalogue with category filter; clicking any curated equation loads its reactants straight into the flasks. |
| Periodic Table | Trend chart: choose property (electronegativity, radius, ionization, melting point) and slice by period or group; plots only real values and skips missing ones. Plus trend explanations panel and ionization heatmap from Stage 44. |
| Experiments & Quests | Story-arc overview: all six chains with per-arc progress bars and a one-tap “Continue arc” button that jumps to the next unfinished mission. |
| Quiz & Learn | Mistake review queue: missed multiple-choice questions are stored locally (deduplicated, wrong count, capped 25), reviewable with one tap and removed when answered correctly; “Why?” explanation shown after every quiz answer. |
| Gallery | Collections (rename/assign per molecule, filter pills with All/Unsorted) and side-by-side compare of any two saved/showcase molecules with shared thumbnail, formula, atom/bond counts, molar mass and curated property card when known. |
| Sandbox Physics | Quick mixtures presets: Air (N2+O2), salt pair (Na+Cl), water pieces (H+O), fizzy mix — each loads a fresh undoable box. |
| States Lab | Gas-law chart: live V–T line at current n and P with a marker at the current temperature; particle animation speed now scales with temperature too. |

## Progression (cosmetic only, no paywall knowledge)

- `progression.ts` derives XP from real local progress: builder discoveries ×12, reactions ×14,
  periodic elements ×2, states experiments ×10, sandbox goals ×15, mission stars ×25, quiz correct ×5
  and answered ×0.5. Levels use `floor(sqrt(xp / 40)) + 1` with a bounded progress bar to next level.
- Daily streak persisted per local date; consecutive days grow the streak, gaps reset it, best kept.
- Daily experiment suggestion: deterministic by date from 8 curated activities across all rooms;
  Home shows one idea with a “Try it now” button.
- Achievement shelf: 9 human fa/en achievements (first builder, reaction hunter, atlas walker,
  phase pilot, particle friend, star collector, practice habit, clear thinker, lab veteran) driven
  only by real stats; locked achievements show their hint on hover/screen-reader text.
- Cosmetic lab skins: Night (level 1), Sunrise (level 2), Ocean (level 3), Aurora (level 5). Picking
  a locked skin is blocked; selection persists and only changes stage/ambience gradients. Every
  lesson, tool and mode stays free.

## Tests

- `packages/chem/src/geometry.test.ts` (water bent, methane tetrahedral, CO2 linear, NH3 pyramidal).
- `quizMistakes.test.ts` (queue dedupe/remove, corrupt-save sanitisation, non-choice skip).
- `progression.test.ts` (XP/levels, achievements, skin locks, streak days, daily suggestion).
- `modes-v4.test.tsx` (builder geometry UI, quest arcs, gallery collection + compare).
- `chemistry-ui.test.tsx` extended for trend chart and gas chart.
