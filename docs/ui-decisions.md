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
