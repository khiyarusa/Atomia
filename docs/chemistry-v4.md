# Atomia v4 — Chemistry depth (Stage 44)

All content below is hand-authored, sourced from standard school/general chemistry references, and
counted by `scripts/audit-counts.mjs` in CI.

## Real counts after this stage

| Dataset | Before (v3) | Now (v4) | Details |
| --- | ---: | ---: | --- |
| Elements | 118 | **118** | Added curated first ionization energy (kJ/mol) for the first 20 elements only; others honestly “Not listed” |
| Compounds | 65 | **77** | +12: methanol, ethene, ethyne, sodium acetate, calcium chloride, potassium chloride, ammonium chloride, copper(II) oxide, aluminium oxide, iron(II) sulfate, sodium sulfate, barium sulfate |
| Reactions | 64 | **74** | +10: CaO+CO2, Na+Cl2, Mg+CuSO4, CaCO3+H2SO4, HCl+AgNO3, Fe+S, KOH+H2SO4, KBr+Cl2, Ca(OH)2+CO2, water electrolysis |
| Missions | 17 | **19** | +2: “Split water with electricity” (Reaction Detective), “Chill helium toward absolute zero” (Phase Journey) |

Every new reaction is atom-balanced by the engine at load time and validated by the data tests;
every new compound has fa/en name, properties, uses, hazards, fun fact and source note.

## New depth modules

- **Indicators (`packages/data/src/indicators.ts`):** litmus, phenolphthalein, methyl orange,
  bromothymol blue, universal indicator with fa/en colours, approximate pH zones and classroom
  notes. `indicatorReadingAt()` drives the new indicator selector in Reactions → pH tools.
- **Solubility (`packages/data/src/solubility.ts`):** seven classroom solubility rules with fa/en
  exceptions and six worked examples (NaCl, AgCl, BaSO4, KNO3, CaCO3, Cu(OH)2), shown in the
  Reactions → Chemistry corner.
- **Electrochemistry & organic basics (`packages/data/src/chemistryBasics.ts`):** oxidation,
  reduction, cell, anode/cathode cards; six functional groups (alkane, alkene, alkyne, alcohol,
  carboxylic acid, amine) with patterns and examples; periodic trend explanations for radius,
  electronegativity, ionization and melting points.
- **Gas laws (States Lab):** volume readout and presets kept; added plain-language Boyle and
  Charles law notes next to the ideal-gas equation.
- **Periodic trends explorer:** new ionization-energy heatmap (missing values honestly hatched,
  first 20 elements only), ionization row in the element detail card, and a plain-language trend
  explanation panel.
- **Reaction models (`packages/chem/src/kinetics.ts` + Reactions Lab UI):**
  - Limiting reagent and theoretical mass already existed; added **yield slider (10–100%)** with
    actual vs theoretical product mass, clearly labelled “Teaching model”.
  - **Rate factor model** combining temperature (+20 K ≈ ×2 near room temperature, clamped),
    concentration multiplier, catalyst ×1.8 and surface-area multiplier; shown with explicit
    “teaching model, not a measured rate law” note.
- **Safety layer (`packages/data/src/safety.ts`):** hazard style map with icons + plain fa/en
  guidance for none/low/medium/high, displayed in the Reactions result safety box and hazard chip;
  forbidden-content term list enforced by `depth.test.ts` across all compounds, reactions,
  missions, observations, safety notes and indicators (no explosive/drug/poison synthesis
  instructions).

## Honest limits

- Ionization energies cover only 20 elements; the heatmap leaves the rest hatched and says so.
- Rate and yield factors are teaching models with clamped ranges, not experimental kinetics.
- Indicator colours are three-zone classroom guides; the pH calculation remains the simplified
  strong-acid/base model at 25 °C (pre-existing honest note kept).
- Electrochemistry is a qualitative concept list grounded in curated reactions (e.g. Zn+CuSO4),
  not a full electrochemical potential table.
