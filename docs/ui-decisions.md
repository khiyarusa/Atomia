# UI decisions

Patterns recorded per screen (trigger → anchor → settle). Source: open-ui pattern study (patterns only, no copied code/assets).

## Stage 00 — Shell & Home
- Language toggle: trigger on topbar chip → anchored inline, no modal → spring settle 180ms; keyboard focusable, `dir`/`lang` updated together.
- Home path doors: hover/focus lift 4px spring → accent border per mode → reduced-motion disables transform. Max 3 big choices; footer holds limits + creator corner.

## Stage 12 — Home & onboarding
- Continue chip: resume last room from local storage → immediate navigation → spring press feedback.
- 2-minute tour banner in builder: live step checklist anchored above stage → step dots settle 180ms → success card offers Finish.

## Stage 13 — Polish & motion
- Sound toggle in topbar: mutable pref persisted, WebAudio tones only after user gesture; no sound when muted or unavailable.
- Micro-interactions: active press scale 0.97, focus glow ring, card border transitions; open-ui trigger/focus/settle patterns recorded across modes; reduced-motion disables animations globally.

## Stage 31 — v3 design system completion
- Theme toggle: trigger on topbar chip → instant palette swap via html[data-theme] (persisted; respects OS preference on first run) → 220ms color transition; reduced-motion removes transition. Light + dark palettes both pass WCAG AA token contrast tests.
- Confirm dialog: trigger from destructive actions (Gallery delete) → modal with role=dialog/aria-modal, Cancel focused first, Escape or backdrop closes → focus restored to trigger; 220ms spring enter.
- Toasts: trigger from save/share/copy/delete/back-online → fixed bottom corner stack (max 3 visible, 4.2s auto-dismiss) → 220ms spring slide-in; role=status aria-live=polite.
- Error boundary: catches render errors → centered panel with plain-language fa/en message and Try again / Reload app actions; no white screen.
- Offline/update banners: top-of-shell role=status strips with clear next action.

## v5 (Stage 54) — true 3D lab visual system
- Canvas-first rule: every molecule/reaction/particle view is a WebGL scene with a shared generated
  lab backdrop (gradient, glossy bench, glassware silhouettes, bokeh) and day/night lab themes;
  glass panels float above the canvas with backdrop blur and subtle spring lift.
- Tokens: `--v5-canvas-bg`, `--v5-glass`, `--v5-glass-strong`, `--v5-glass-border`, `--v5-glow`
  (night + light overrides) drive panels, topbar, stage frames and toolbars; palette radii/spacing/
  motion tokens from v4 remain. Hero title uses a cyan→violet→pink gradient on dark and deep
  navy→violet→rose on light (AA contrast maintained).
- Mode/temperature reactivity: reaction glow light follows reaction colour/rate; states add a
  substance-coloured point light + glow ring scaled by energy; sandbox fill light warms with kinetic
  energy; MoleculeScene supports `accentColor` for per-mode/element rim+fill tint.
- RTL: canvas scenes are `dir="ltr"` islands; controls, hints, labels and panel grids use logical
  properties; formulas stay LTR-isolated. Reduced motion keeps glossy 3D but disables auto-rotate,
  breathing/springs/bursts and CSS transitions.

## Stage 62 — Home & simplified entry decisions

- Home has ONE primary CTA ("Build a molecule") and two quieter secondary paths (Play missions, Explore
  elements) in the hero; the 8-mode grid sits right below with colorful mode-hued cards and CSS-only mini
  visuals (no extra WebGL contexts). Favorites pills and recents chips were removed from the home wall;
  favorites/recents persistence helpers stay for backwards compatibility and palette ordering later.
- Progress, achievements, daily idea and skins moved into a collapsed "Your journey" `<details>`; the
  first-5-minutes card stays visible below the grid because it is the beginner on-ramp and tests rely on it.
- Topbar simplified to brand + back/room label + palette + help `?` + theme + language + Settings. Lab day/night
  and sound moved into the Settings sheet grouped by Appearance / Motion & quality / Language / Accessibility /
  Data & help. The old "More" menu was removed; all 8 modes are one tap away on Home and also searchable in
  Ctrl/Cmd+K. Design System and About are reachable from Settings (and About from the footer creator corner).
- Screenshot filename `more-menu-en.png` is kept for baseline continuity but now captures the Settings sheet.
- Palette now uses subsequence fuzzy matching and deep-links elements straight into the 3D element card.

## Stage 63 — Builder feel decisions

- Atom tray now has a search field (symbol + fa/en names), a Recently used row (distinct accessible name
  "Add recent …" so screen-reader users never confuse it with the palette), family-colored borders, and
  pointer drag-out: a glossy ghost follows the pointer and dropping over the 3D stage adds the atom.
  Honest note: the atom is added through the same VSEPR-ish auto-layout as a palette click — we do not claim
  exact cursor-plane placement.
- Valence meter shows the real share of atoms whose valence is satisfied (progressbar with localized label).
- Formula tokens animate per element/count (`H₂O`), a celebration banner fires once when a new curated
  compound is structure-matched, and the compound card still says plainly when something is unknown.
- Clear asks for confirmation and can be undone immediately; duplicate atom copies the selected element;
  double-clicking the 3D canvas resets the camera. Bond list and export/import moved behind labelled
  disclosures to reduce visible clutter; power is unchanged.

## Stage 64 — Living lab decisions

- Pooled GPU particle caps now follow the v6 plan per tier (`fxParticleCap` 500 / 2000 / 6000) and all
  three lab scenes (Reactions, States, Sandbox) allocate their `ParticlePool` from that cap. The old
  ambient molecule particle cap (`particleMax` 120/300/700/1400) stays separate and still respects
  weak-tier budgets.
- Reaction 3D renderer adds a pour/rise + gentle centre-vessel swirl on Mix, and Exothermic/Endothermic
  energy cues: warm glow vs cool frost tint with slower motion for endothermic. The UI says plainly
  "Visual cue only … no invented heat numbers"; no ΔH values are shown unless hand-authored data exists.
- States Lab adds live T/P/V gauges with tweened bars, a phase-change status line and logical-property
  ticks so RTL mirrors correctly. Values still come straight from `idealGasVolume` + curated phase points.
- Sandbox adds an optional pooled atom trail layer (off by default on weak/Lite devices), keeps its own
  360-atom cap and now displays `particles / 360` honestly; renderer exposes `setTrails` and clears the
  pool when disabled. Sound stays opt-in and is now muted by default to match the settings copy.

## Stage 66 — Unified progression & mode depth decisions

- Home adds a deterministic offline "Today's molecule" card (date-seeded from structured curated compounds,
  with a Build it shortcut that loads the real graph) and one cross-mode quest card with a conic progress ring
  computed only from real LabStats (elements explored, compounds discovered, reactions run, states/sandbox
  goals, stars, quiz answers). When complete, a status line celebrates.
- Periodic table main screen is decluttered: quick filter chips (All / Metals / Nonmetals / Gases) stay above
  the fold; detailed filters, heatmap selector and trend chart moved into a labelled "More filters & trends"
  disclosure. Tiles play a short color/stagger wave when filters change; element detail slides in; Add to
  builder and Quiz me shortcuts are first-class.
- Missions get an animated chain path map (done ★ / current glowing node / locked), a 3-level hint ladder
  (goal → step tip → room instruction) and animated star rating on completion; XP/stars still unlock cosmetic
  skins via level (never paywalls).
- Quiz adds reaction-product and room-temperature-state question generators derived only from curated
  reactions/elements, a focus selector (mixed/molecules/elements/equations/reactions/states), optional
  stopwatch (no penalty), animated correct/wrong feedback and a persistent session summary with review links.
- Gallery cards lift on hover/focus (living thumbnails), duplicate creates a clearly named copy, and
  existing rename/delete+undo/collections/compare/export/import/schema v3 remain.
- Builder adds quick templates (water, methane, CO2, ammonia, ethanol from curated data), an undoable Tidy
  layout action that recenters the camera, and an optional Measure overlay showing approximate bond lengths
  and angles from the idealized layout with an explicit "not lab-measured geometry" note.
- CI baseline refresh: visual-diff accepts an opt-in `workflow_dispatch` input `refresh_baselines=true`
  (still runs anti-paper proof and uploads artifacts; normal push/PR runs stay strict at 10%).

## Stage 67 — Weak-system performance decisions

- Perf CI now enforces the plan table: soak heap growth ≤ 30 MB (was 128 MB; measured 0 B),
  mode switch perceived latency ≤ 300 ms (click on home mode card → Suspense skeleton/room main replaces
  home `main`), alongside existing bundle, TTI, FCP, heap, weak p95 software ceiling, draw-call and tier
  floor gates. Particle caps 500/2000/6000 are enforced by `particleCapForTier` tests and used by all
  three pooled lab scenes.
- Settings adds a Battery saver toggle (persisted `atomia.batterySaver=on`): forces `preferredQuality()`
  to `low`, sets `data-weak="1"` (less blur/ambient motion), turns off decorative CSS animations, while
  chemistry and content stay identical. Manual quality override, auto FPS watchdog hysteresis (existing
  `AdaptiveQuality` cooldown) and plain-language quality hint remain in the same Motion & quality group.
- Code splitting unchanged (Three.js lazy chunk, per-mode lazy routes, data lazy on Home/palette, worker
  layout for >8 atoms, gallery thumbnails deferred 30 ms); no new runtime dependencies were added in v6.
  Disposal paths call `forceContextLoss`/dispose per existing v5 audit and soak exercises 56 mode switches.

## Stage 68 — Accessibility, i18n & visual proof decisions

- Dialog focus trap (`trapFocus` in Feedback.tsx) applied to Confirm, Settings, Help and Command Palette;
  `?` toggles a localized shortcuts dialog; Esc restores focus to trigger.
- Builder hard cap 500 atoms in the store with plain fa/en message; no crash, no silent data loss.
- Test gates: catalog parity + Persian script, no literal placeholder/aria-label/default-name strings,
  no TODO/FIXME in shipped source, cap/focus/help/rapid-click hostile tests.
- CI artifact `a11y-visual`: mobile 390×844 screenshots of home + 8 modes in en/fa (Lite + battery saver
  deterministic) and deuteranopia/protanopia simulations from CI home captures with color richness
  assertions. NVDA/VoiceOver human testing remains an honest manual checklist (shared CI box has no
  screen-reader session).
