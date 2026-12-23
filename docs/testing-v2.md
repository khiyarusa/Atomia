# Atomia v2 — Testing, coverage & bug sweep (Stage 27)

## Honest test & coverage reporting

CI runs:
1. `npm run typecheck`
2. `npm run validate:data` (dataset schemas, counts, valence, charge balance, atom balance)
3. `npm test` (unit, fuzz, property, regression and jsdom UI interaction tests)
4. `npx vitest run --coverage` (coverage thresholds enforced in `vitest.config.ts`; HTML/summary uploaded as CI artifact `coverage`)
5. `npm run build`
6. Bundle budget + screenshots + throttled perf report jobs

Reported honestly from CI run [51275357086](https://github.com/khiyarusa/Atomia/actions/runs/51275357086):
- **97 tests passing** across **28 test files** (20 data-validation tests + 77 others; coverage run repeats all 97).
- Coverage of the chemistry engine (enforced scope in `vitest.config.ts`): **lines 97.89%** (512/523),
  **statements 97.89%**, **functions 98.21%** (55/56), **branches 94.81%** (311/328).
- Full JSON summary committed at `docs/reports/coverage-summary.json`; CI uploads the HTML `coverage` artifact.
Counts and percentages are printed by CI on every commit — no rounded marketing numbers.

## Added in Stage 27

- **Builder fuzz**: 300 seeded random actions (add/bond/remove/undo/redo/clear) checking
  graph invariants (valid bond indices, no self/duplicate bonds, bond orders 1–3, history caps)
  plus undo/redo round-trip and redo-clear-on-edit.
- **Balancer property tests**: up to 200 random reaction combinations verified for element
  conservation and positive integer coefficients; invalid inputs and stoichiometry limiting
  reagent/yield errors covered.
- **Regression suite** (`apps/studio/src/regressions.test.ts`): every v1 bug found in the
  Stage 20 audit / Stage 22–26 work encoded as a test where deterministic:
  template data gone, counts curated, single-reactant reactions reachable, More menu closes
  after navigation, phase/preset labels localized, numeric periodic progress persists.
- **UI interaction tests** (`apps/studio/src/ui.test.tsx`, jsdom + Testing Library): clicking
  builder palette updates atom counts; mixing H2 + O2 shows the balanced equation; mixing a
  single substance (H2O2) works with Flask B = None; mission learning check gates Finish;
  States preset changes the phase; Periodic detail opens/closes; Gallery search filters;
  Quiz reveal + answer flow works; App More menu closes and navigates.
- **Sandbox hotspot fix**: `stepSandbox` now uses maps/sets for particle lookup, bond lookup
  and valence counts instead of linear `find`/`hasBond`/`bondCount` scans inside the O(n²) loop.

## Known bugs

| Severity | Count open | Notes |
| --- | ---: | --- |
| P0 | 0 | — |
| P1 | 0 | — |
| P2 | 1 | Quest step completion is ticked manually (documented in playtest notes); auto-verifying the built graph from the Quests screen is deferred. |
