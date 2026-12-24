# Atomia v6 — Bug sweep, hostile QA & beginner proof (Stage 68)

## Defects found & fixed during v6 (with regression coverage)

| # | Where | Issue | Fix |
| --- | --- | --- | --- |
| 1 | Home continue chip | 28px tall button failed 44px touch target in a11y gate (run 51490652080) | `.continue-chip` min-height 44px + inline-flex (commit 133896e); a11y suite green afterwards |
| 2 | Periodic detail close | A11y script clicked first `.chip`, now "Quiz me", leaving the room and timing out | Close button got `data-action="close-element"`; a11y script targets it explicitly |
| 3 | Periodic layout | New quick-filter details wrapper initially had a stray closing div; caught by local typecheck before push | Removed stray tag; typecheck green |
| 4 | Settings copy vs behavior | Sound was on by default while UI text said "muted by default" | `loadSoundEnabled` now defaults to false; sounds test + settings toggle test updated |
| 5 | Sandbox default name | Hard-coded `"My experiment"` ref fallback | Ref defaults to `""`, i18n default used in payload/copy; lint test forbids regression |
| 6 | Builder huge molecule | No explicit upper bound in store | `BUILDER_MAX_ATOMS = 500` cap in store (addAtom/addAtomsCount) + friendly fa/en toast; hostile test adds 620 atoms |
| 7 | Dialogs focus | Esc/initial focus existed but Tab could leave dialog | `trapFocus` helper applied to Confirm/Settings/Help/Palette; test verifies wrap + focus restore |
| 8 | Palette results | Existing test ambiguous after 8 mode cards added to home | Tests scope palette queries to dialog; palette reaction deep-link test added |
| 9 | Data additions | Propane combustion duplicated an existing curated reaction; dedupe silently dropped it and count was 81 | Replaced with hand-authored iron + chlorine reaction; data tests assert exact counts 85/82 |
| 10 | Vite build warning | Data module imported dynamically in Home/Palette and statically via lazy modules | Kept dynamic for Home/Palette initial bundle; bundle gate remains green (initial gzip ~168 KB) |

## Hostile checks (all green in CI unless noted)

- `hostile-v6.test.tsx`: 500-atom cap, focus trap + Escape restore, `?` help dialog, 12 rapid mode-card clicks.
- Existing hostile suites: 60-event resize storm, 160+ atom molecules, malformed gallery/experiment imports,
  offline/online recovery, WebGL context loss fallback/retry, corrupt saves, quota failures.
- E2E beginner en+fa: build water → recognized → save → reaction → mission → quiz; now also asserts first
  molecule completes in < 180 s on the CI runner (honest measured time printed in log).
- A11y: 52 screens × fa/en × dark/light; new controls covered; artifact `a11y-visual` has mobile 390×844 +
  color-blind simulation proof.
- No P0 crasher, data-loss or invented-chemistry path found. Honest deferred item: human NVDA/VoiceOver
  session not run on shared CI box (manual checklist in a11y-audit.md).
