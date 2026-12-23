# Atomia v4 — UI/UX 4.0 (Stage 41)

## What changed

- **Design refresh:** new glass/surface tokens (`--surface-glass`, `--glass-blur`, `--elevation-4`,
  `--motion-slower`, `--spring-soft`, `--radius-card`, `--radius-sheet`, `--canvas-min-height`,
  `--focus-ring-strong`) for dark and light themes; larger radius and roomier door cards.
- **Canvas-first layout:** Builder, Reactions, States and Sandbox stage panels now take the full
  width and dominate the screen (`--canvas-min-height`), with glass cards flowing underneath in a
  responsive grid instead of a cramped fixed sidebar. Mobile collapses to one column cleanly.
- **First-run guided path:** Home shows a skippable / resumable “Your first 5 minutes” checklist
  backed by real progress (builder water discovery, any reaction discovered, any mission complete).
  Skipping persists; resuming restores the path; completing it switches to the open-lab state.
- **Command palette (hidden until invoked):** topbar ⌕ button, Home search button, or Ctrl/Cmd+K.
  Searches rooms and actions instantly; lazily loads elements and compounds on open so the initial
  bundle stays small. Clicking a compound loads its graph straight into the Builder. Esc/backdrop
  closes and focus returns to the trigger.
- **Recents & favorites:** every visited room is remembered (deduplicated, capped); favorites can be
  toggled from pill buttons on Home and persist locally.
- **States:** existing empty / loading / error+fix-it / offline / invalid-molecule / no-results /
  update-available states kept and reused on the new Home cards; all controls keep labels and
  44px touch targets.
- **Micro-interactions:** springy card rise, door/chip press feedback, all under the global
  `prefers-reduced-motion` kill switch.

## Tests & gates

- `apps/studio/src/ui-v4.test.tsx` covers first-run skip/resume persistence, palette open/filter/Esc,
  Ctrl+K toggle, and recents/favorites dedupe.
- Visual baselines refreshed from CI screenshots for the canvas-first layout (fa/en × dark/light +
  tiers). Existing beginner E2E (en+fa), a11y suite, and visual diff remain CI gates.
