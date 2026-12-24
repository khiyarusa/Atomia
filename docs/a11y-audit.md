# Accessibility & i18n audit

## Keyboard-only path
- Home: Tab reaches language, sound, More menu, three doors, Continue, tour button; Enter/Space activates.
- Molecule builder: atom palette buttons are native buttons; the "Connect two atoms" selects + Bond button give a keyboard-only path to bond atoms without canvas dragging. Bond mode toggles selection. Undo/Clear/Save are native buttons.
- Periodic table: every tile is a button with a localized accessible name; search + family pills are keyboard operable; Close returns to the table.
- Reactions Lab: two labeled selects + Mix button; result is announced with aria-live="polite".
- Quests, Quiz, Gallery, States, Sandbox: all controls are native form elements/buttons with labels.

## Screen-reader narration
- Builder includes an aria-live="polite" status region summarizing atom/bond counts, recognition result and save events.
- Reaction results and quiz feedback are live regions; tutorial steps use aria-live="polite".
- Chemical symbols and equations are isolated with LTR Unicode isolates inside RTL text.

## Contrast
- packages/ui/src/a11y.test.ts checks WCAG contrast ratios for theme text, muted text and the three mode accents against the lab background.
- Focus-visible rings use a 3px accent outline; doors and atom buttons add a soft glow.

## RTL & fa/en parity
- html[lang=fa] sets dir="rtl"; layout mirrors via logical properties and dir="ltr" is applied only to data/chemical canvases and equation strings.
- packages/ui/src/i18n.test.ts verifies every catalog key has non-empty English and Persian (Persian script) text and identical placeholders.
- All data schemas require both en and fa fields; tests validate every element, compound, reaction and quest.

## Motion & color
- prefers-reduced-motion disables all animations/transitions and stops sandbox auto-motion.
- Element tiles always show the symbol alongside color, so color is never the only signal.


## Stage 38 — v3 accessibility & i18n deep pass
- **Touch targets:** every interactive control has ≥44px height/width (`.chip`, `.pill`, `.primary`,
  `.segmented button`, selects, number/search inputs, sliders, `summary`, brand, toast close, links)
  and the CI a11y script measures every visible control on all 48 screens.
- **Keyboard & focus:** first Tab reaches the skip link with a visible 3px focus ring; Enter jumps to
  `#main-content`; Periodic detail moves focus to the element h1 and restores focus to the tile on
  Close; all mode actions are native buttons/selects/checkboxes/sliders (Sandbox adds atoms with
  buttons, steps with the Step button). ConfirmDialog focuses Cancel, closes on Escape, restores focus.
- **Screen-reader narration (fa/en):** Builder molecule/recognition live status; Reactions outcome
  live narration (`narrationReaction` / `narrationNoReaction`); Quiz feedback live status; States
  phase/observation live region; Sandbox goal list live region; Toast region polite.
- **Text scaling:** typography tokens switched to `rem` (12–56px equivalents) with
  `text-size-adjust: 100%`, so browser text zoom scales the UI.
- **Reduced motion:** global CSS rule + WebGL reducedMotion flag + Sandbox auto-pause + dialog/toast
  animations disabled.
- **Color-blind safety:** element tiles always show symbol + localized name; heatmaps show numeric
  values plus legend; quiz/lesson answers add ✓/✗ text after answering; valence uses text + color.
- **RTL & fa/en parity:** html lang/dir and computed body direction checked on every screen fa/en ×
  dark/light; formula/equation/flashcard items must compute `direction: ltr`; all catalog keys tested
  for non-empty en/fa and matching placeholders; chemical values/units isolated LTR.
- **Automated check:** `scripts/a11y-check.mjs` in CI job `e2e` inspects 48 screens (11 modes +
  periodic detail × fa/en × dark/light): landmarks, single h1, skip link, unique ids, accessible
  names, form labels, live regions, touch targets, LTR formulas, keyboard skip path. Result: PASS.
  The check also caught and fixed a real layout bug: lanthanide tiles were placed on the 8px grid
  spacer row; they now sit in their own 56px row (rows 9/10 for lanthanides/actinides).

## Stage 48 — v4 a11y & accessibility-proof expansion
- `scripts/a11y-check.mjs` now also checks rem text scaling (20px root → 20px body), reduced-motion
  animation/transition collapse, symbol+localized-name presence on every periodic tile (color never the
  only signal), and the command-palette dialog (controls, labels, live region, Escape close) for both
  languages and themes.
- Summary controls are included in the visible-control audit; the command-palette items keep a 44px
  minimum target.
- Result: PASS across 52 screens (11 modes + periodic detail + palette × fa/en × dark/light), with
  rem scaling, reduced motion, keyboard skip path, RTL/LTR and touch-target checks green.

## Stage 58 — v5 accessibility verification

- Added keyboard orbit/zoom/reset on 3D molecule views (Arrow keys, +/-, 0/Home) with localized
  `aria-description`; focus ring on `.molecule-scene:focus-visible`; `role=img` labels localized.
- Added polite live text narration for molecule scenes in fa/en (Builder keeps its richer narration
  to avoid duplicate announcements); reactions/states narrate results and phase changes.
- Fixed reduced-motion global rule to `transition-property: none !important` so rem text scaling is
  immediate and measured correctly under WebGL load; reduced-motion keeps glossy 3D static/calm.
- Colorblind-safe: symbol+name tiles, ± charge halo glyphs + legend, ✓/✗ quiz marks + explanations,
  hazard icon+label, phase text pills.
- Automated a11y suite covers 52 screens (all modes + periodic detail + command palette × fa/en ×
  dark/light), controls, labels, landmarks, rem scaling (20px root → body 20px), reduced-motion
  durations ≤0.05s, skip-link keyboard path, RTL/LTR direction. Updated hostile/3D tests in
  `apps/studio/src/v5-hostile.test.tsx`.

## Stage 68 — v6 accessibility, i18n & visual proof

- **Focus trap**: `trapFocus` helper in `Feedback.tsx` now cycles Tab / Shift+Tab inside ConfirmDialog,
  SettingsDialog, HelpDialog and CommandPalette; Escape closes and restores the trigger focus. Tested in
  `hostile-v6.test.tsx`.
- **Keyboard**: `?` opens the shortcuts help (ignored while typing in an input); `?` button in topbar too;
  full journey Home → Builder → add/bond/save works with native buttons/selects (verified by E2E en+fa).
- **Screen-reader narration**: Builder live molecule sentence, Reactions result narration, States phase
  announcement + `phaseChanged` status, Sandbox goals, Quiz feedback + session summary, Online/offline and
  toast live regions; icon controls have aria-label + title; all new controls have localized names.
- **Visual a11y**: 200% zoom/rem scaling gate unchanged (52 screens × fa/en × dark/light);
  44px targets enforced including new Continue chip (fix-forward 133896e), daily/cross-quest buttons,
  filter pills, mission nodes, hint button, quiz focus/timer, duplicate/template/measure controls.
  New CI artifact `a11y-visual` contains 18 mobile 390×844 captures (home + 8 modes × en/fa, Lite/battery-
  saver deterministic) and deuteranopia/protanopia simulations of CI home screenshots with color-richness
  assertions (`scripts/a11y-visual.mjs`).
- **Honest limits**: NVDA/VoiceOver human sessions were not possible on the shared CI box; automated
  roles/names/labels/live-region/touch/contrast/RTL checks + keyboard walk are the gate. Documented as
  manual checklist below.
- **Manual NVDA/VoiceOver checklist (for a human reviewer)**: (1) Home headings read H1 → H2; (2) Ctrl+K
  dialog traps focus, announces "Search the lab", Esc returns to trigger; (3) Builder atom palette reads
  "Add Hydrogen", Bond mode + connect selects form H₂O and polite status announces "Water"; (4) Reactions
  Mix announces equation + observation; (5) States slider changes announce phase change; (6) Quiz option
  feedback announces correct/wrong + why; (7) Delete dialog focuses Cancel first; (8) ? dialog lists
  shortcuts.
- **fa/en parity**: catalog ≥760 keys parity test + Persian script; new keys for daily molecule, cross
  quests, periodic quick filters, mission hints, quiz focus/timer/summary, duplication, builder
  templates/measure, battery saver, explanations, atom cap, all translated; no literal placeholder
  attributes/literal aria-labels/hard-coded default experiment name (test `i18n-v6.test.ts`); no TODO/FIXME
  in shipped source.
