# PROGRESS (Atomia — stages 00–19 complete ✅)

## Stage 00 — Foundation & CI ✅
- Monorepo, tokens, fa/en RTL shell, CI green.

## Stage 01 — Chemistry engine core ✅
- Graph, valence, formula, mass, canonical hash + tests.

## Stage 02 — Elements + periodic table ✅
- 118 elements fa/en + explorer UI.

## Stage 03 — WebGL renderer ✅
- Instanced glossy atoms/bonds, adaptive quality, orbit camera, picking API + layout tests.

## Stage 04 — Molecule builder ✅
- Snap-bond builder, VSEPR-ish 3D auto-layout, live valence feedback.

## Stage 05 — Compound recognition ✅
- 500+ compounds + structure/formula match card + gallery save.

## Milestone 1 — Stages 00–05 (Core foundation)
- Working chemistry engine + dataset + builder + 3D renderer + recognition in fa/en; CI enforces typecheck/tests/schema/build.

## Stage 06 — Reactions lab ✅
- Balancer/stoichiometry + 300+ balanced reactions + flask animation UI.

## Stage 07 — States lab ✅
- Phase chamber, temperature/pressure sliders, ideal gas law.

## Stage 08 — Sandbox physics ✅
- Deterministic toy particle physics with collisions, bonding, heat/gravity.

## Stage 09 — Experiments & quests ✅
- 130+ guided missions, stars, unlock chains, local progression.

## Stage 10 — Quiz & learn ✅
- Flashcards, adaptive quiz, streaks.

## Milestone 2 — Stages 06–10 (Play & learn)
- Reactions, states, sandbox, quests, adaptive quiz all working and tested.

## Stage 11 — Gallery & sharing ✅
- Saved molecules, showcase, JSON import/export, PNG share cards.

## Stage 12 — Home & onboarding ✅
- 3-door home + Continue, more menu, 2-minute water tour, About/limits + creator corner.

## Stage 13 — Polish & motion ✅
- Sound manager (mutable, WebAudio), topbar toggle, micro-interactions, reduced-motion respected, open-ui patterns documented.

## Stage 14 — Accessibility & i18n deep ✅
- Skip link, keyboard paths, aria-live molecule narration, WCAG contrast tests, fa/en catalog parity test, a11y audit doc.

## Stage 15 — Performance & lightness ✅
- CI bundle budget enforces <1.5MB gzip initial JS; tier budget tests; perf docs.

## Milestone 3 — Stages 11–15 (Sharing, polish, quality)
- Gallery/share, home/tour, sound+motion, accessibility/i18n audit and enforced performance budgets are in place.

## Stage 16 — Bug sweep I ✅
- Seeded fuzz tests for random graphs, formula round-trips and reaction balancing atom conservation; bilingual humanized error mapper.

## Stage 17 — Content expansion ✅
- Added curated everyday compounds with fa/en fun facts, 300+ balanced reactions, bonus quests.

## Stage 18 — Beginner usability scenarios ✅
- Scripted zero-knowledge scenarios pass in en and fa (build H2O -> recognition card -> reaction -> first quest -> quiz), usability notes documented.

## Stage 19 — Release 1.0 ✅
- Version 1.0.0, Tauri icon generator, GitHub Actions release workflow building Windows/macOS/Linux installers, Playwright CI screenshot job, release/signing docs, CHANGELOG 1.0.0.

## Milestone 4 — Stages 16–19 (Release quality)
- Fuzzed engine + humanized errors, expanded content, scripted beginner scenarios in both languages, and a complete CI release pipeline for 1.0.
