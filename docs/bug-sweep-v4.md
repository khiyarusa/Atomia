# Atomia v4 — Stage 48 bug sweep & beginner proof

## Hostile pass (automated + manual review)
- **Rapid interaction:** `apps/studio/src/hostile-v4.test.tsx` exercises 60 resize events, 120 atom
  additions followed by 100 undo + 100 redo operations, and a 160-atom molecule layout/formula/mass/
  valence check — all finite and stable.
- **Mid-reaction switching:** language and theme rerenders during a running reaction keep the equation,
  explanation and result intact.
- **Corrupted/hostile imports:** gallery JSON with 300 items and malformed experiment files are
  validated or rejected without throwing; experiment import caps hostile payloads.
- **Offline/online recovery:** offline banner appears and online event restores the page with a
  humanized toast.
- **Huge molecules / empty states:** layout, formula, molar mass and valence checks remain finite for
  large graphs; existing empty/loading/error states remain covered by the UI and state-machine suites.
- **Beginner scenarios fa+en:** `scripts/e2e-beginner.mjs` in CI walks build water → recognize → save →
  run reaction → finish mission → quiz in both languages.
- **Accessibility:** `scripts/a11y-check.mjs` now validates 52 screens (all modes, periodic detail and
  command palette × fa/en × dark/light) including rem text scaling, reduced motion, symbol+name on
  periodic tiles, summary controls, touch targets, focus skip path, LTR formulas and RTL direction.
- **Visual QA:** CI captures and pixel-diffs all 54 screenshots against committed baselines.

## Notes
- No P0 crashers or data-loss paths were found in this pass.
- The reduced-motion text-scale check waits for the 0.01ms transition to settle before reading computed
  font size; the app itself still scales body text with the root font size in all themes.
