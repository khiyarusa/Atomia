# Stage 76 — UI & words — lively, spacious, max 3, human copy

Skills/tools: stage-runner, cute-ux-guardian, i18n-rtl-checker, accessibility-checker, docs-examples-writer (stage-runner always; plan §13).
Read first: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md`, this file.

Context: Plan §7-§9, §12. The chrome around the lab: calm, alive, beginner-first, Persian and English done properly, words like a person.

## Tasks

- [ ] Canvas-first layout: slim chrome, floating/collapsible panels overlay (one at a time beginner mode), Esc/focus discipline, density setting Comfortable/Compact.
- [ ] Motion system: shared easing/duration tokens, panel/tile/button/snap micro-animations, transform/opacity only, interruptible, reduced-motion fade/none.
- [ ] Beginner max-3 census test in CI per default state (plan §7.3); contextual tips one-at-a-time anchored dismissible fa/en.
- [ ] Vertical-text prevention by construction (plan §8.2 primitives) + regression suite: DOM geometry assertions, screenshot matrix fa/en RTL/LTR 3 sizes 200% scale, property test with random fa/en strings (ZWNJ, formulas, digits).
- [ ] Creator corner regularised in About: Amin, Telegram @mozrd (+ Rubika @angosht0 if present in v6 per stage 70 record); discreet, focusable, labelled fa/en; README credit line.
- [ ] Copy purge: plan §9 list applied to app strings, README fa/en, release-note templates; copy lint in CI with recorded allowlist; fa rewritten as natural Persian, en as natural English; honesty lines (model limits, exaggerated motion) present.
- [ ] Catalogue parity fa=en enforced; no silent fallback; bidi isolation for formulas/charges tested.
- [ ] Captures: UI matrix fa/en light/dark incl. About + tips + dialogs; §5 gates + checklist; census counts in PROGRESS.

## Acceptance

- [ ] Max-3 census green; vertical-text suite green incl. property tests; copy lint green with purge count vs stage 70.
- [ ] Creator corner E2E test passes; screenshots show spacious tidy UI around rich scenes.
- [ ] CI green; PROGRESS evidence.

## Evidence for PROGRESS

- Pushed commit SHA on `main` + green CI run links (real test counts).
- Screenshot paths + manifest metrics + census numbers for scenes touched.
- Measured numbers this stage promises (budgets/census/counts), honestly labelled if unmeasured.
- §5.4 visual checklist sign-off for captures this stage produces.

Truth rule (plan §14): done only with pushed commit + green CI +
PROGRESS evidence. Fix red CI first. Stuck >30min: note it, move on,
return later. Never force-push, never touch kumo-moz or server
auto-pause settings, never disturb other agents.
