# Atomia v5 — Bug sweep, accessibility and beginner proof (Stage 58)

## Hostile pass — issues found and fixed during v5

| # | Severity | Found | Fix |
| --- | --- | --- | --- |
| 1 | P0 (visual) | WebGL contexts were not force-released on dispose; repeated navigation/screenshot loops hit browser context limits and fell back / timed out | `renderer.dispose()` now calls `forceContextLoss()`; thumbnail generator uses one shared temporary context and disposes it; lab scenes dispose the stage core |
| 2 | P0 (visual) | Ghost-only mission target molecules (all atoms `ghost`) were never created because ghost mesh creation lived inside the `solidAtoms.length > 0` branch; bond-only target showed | Hidden zero-count atom instance keeps the scene alive and ghost mesh now builds for all-ghost visuals; `animateLife` animates ghost atoms + bonds |
| 3 | P0 (accessibility) | Reduced-motion global rule used `transition-duration: 0.01ms !important` (initial `transition-property: all`), so root font-size changes transitioned and `getComputedStyle` read stale 16px while the WebGL loop kept the main thread busy | `transition-property: none !important` in the reduced-motion block; rem text scaling passes on all themes/languages |
| 4 | P0 (visual) | Reaction particle sprites were ~1000 px because the point shader scaled by 220/z; additive blending produced a white-washed canvas hiding the glassware | Shader scale reduced to 18/z and particle sizes tuned; reaction/states/sandbox scenes pass all anti-paper thresholds |
| 5 | P0 (visual) | Light/day lab backdrop was near-white and shadows too pale (`shadowFraction < 1.5%` on home/gallery light) | Day lab gradient/bench darkened, exposure 0.84, contact shadows retained; day theme still colourful but never paper |
| 6 | P0 (visual) | Flat 2D SVG schematic fallback (`SchematicMolecule`) and CSS div flasks / DOM span particles / SVG gallery thumbs were in the real user path | Replaced by shared WebGL scenes; fallback is now honest fa/en message + text description + retry (no flat molecule drawing). Context-loss retry verified |
| 7 | P1 (performance) | Home hero WebGL init blocked main thread > TTI budget on weak/SwiftShader profiles; `networkidle` measurement included deferred lab chunk | Hero mount deferred behind glossy skeleton on weak devices (`isWeakDevice` 1.8 s; 0.2 s otherwise); perf harness measures doors-visible TTI at `domcontentloaded`, samples FCP one frame later |
| 8 | P1 (performance) | Multiple `MeshPhysicalMaterial` programs per context made CI/screenshot initialisation slow; hero/first paint risk | Atoms keep clearcoat `MeshPhysicalMaterial`; bonds, ghosts, glass, liquids, bench use `MeshStandardMaterial`; generated equirect env instead of RoomEnvironment scene; low tier skips env map |
| 9 | P1 (correctness) | Perf harness clicked the new "Preview 3D" chip instead of "Open in builder", measuring the small gallery preview as the Caffeine fixed scene; FCP was `null` after `domcontentloaded` | Click targets `Open in builder` (chip index 1), waits for `data-scene-ready="1"`, 150 ms FCP sample delay; fixed-scene FPS/draw calls measured on real Builder Caffeine scene |
| 10 | P1 (visual) | Periodic main screen and Quest/Quiz 3D visuals were below the fold in 1280×800 proof viewport; reachable only by scrolling | Periodic spotlight, Quest target ghost and Quiz clue moved above the fold; local screenshots confirm canvas boxes inside viewport |
| 11 | P1 (visual) | Hover badge, charge halo and valence feedback needed non-color-only signals; weak tier started with electron shells on | Badge shows symbol + localized name; charge halos include `+`/`−` glyphs + plain-language legend; Lite tier starts with shells off |

## Hostile test suite

`apps/studio/src/v5-interactions.test.tsx`, `v5-modes.test.tsx`, `v5-hostile.test.tsx` plus existing
`hostile-v4.test.tsx`, `robustness.test.tsx`, `regressions.test.ts` and fuzz suites cover:
rapid fa/en + theme switching on 3D modes; context loss + retry text fallback; no flat DOM drawing
fallback; keyboard orbit/zoom/reset; hover/invalid-bond shake; ghost/all-ghost molecules; huge
molecules (160+ atoms in existing hostile tests); corrupted gallery/experiment imports; offline
recovery; rapid resize storm. `npm test` runs the full suite in CI (quality job).

## Accessibility (Stage 58 additions)

- **Keyboard orbit/zoom**: focus the 3D molecule view (Tab) and use Arrow keys to orbit, `+`/`-` to
  zoom, `0`/`Home` to reset. `aria-description` (fa/en) explains the keys; existing palette,
  Connect-two-atoms selects and Bond mode remain full keyboard paths.
- **Screen-reader narration**: molecule scenes emit a polite live text description (atoms, bonds,
  element counts) in fa/en; Builder keeps its richer recognition narration (avoids duplicate live
  regions); Reactions/States already narrate results/phase changes via `role=status`/aria-live.
- **Reduced motion**: glossy 3D stays; auto-rotate, breathing/spring/bursts and CSS transitions are
  disabled (`transition-property: none`); particle spawn caps reduce to slow emitters.
- **Colorblind-safe**: charge signs + legend, valence text messages with cause/hint, hazard icons +
  labels + text, quiz ✓/✗ + explanation, phase names as text; never colour alone.
- **RTL / fa-en**: all new strings have fa/en parity (i18n tests), canvas islands are `dir=ltr`,
  panels/controls use logical properties, formulas/equations isolated LTR.
- **Contrast/scaling**: light + dark tokens AA; rem scaling check passes (root 20px → body ≥19.5px).
- Automated `scripts/a11y-check.mjs` covers 52 screens × fa/en × dark/light, controls, labels,
  landmarks, live regions, rem scaling, reduced-motion durations, skip-link keyboard path.

## Beginner test (automated + checklist)

`npm run e2e:beginner`-equivalent `node scripts/e2e-beginner.mjs` runs in CI in **English and Persian**:
build water (Start with Oxygen → add 2 H → connect via keyboard selects → Water recognized) → save
to gallery → mix H2 + O2 → complete first mission with learning check → reveal flashcard and rate
it → assert zero page errors. All steps pass in CI on stage 56/57/58 commits.

Manual checklist (same path, <5 minutes): open home → hero water molecule visibly rotating and
glossy before click; click Build a molecule → Start with Oxygen → add H twice → connect → Water card
with 3D molecule; open Reactions → Mix → 3D glassware fizz/flame/steam visible; open Quests → tick
steps → answer check → Finish mission; click Save to Gallery → 3D turntable/thumbnails render.
