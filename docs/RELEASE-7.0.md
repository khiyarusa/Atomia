# Atomia 7.0.0 — Real Living 3D Lab

Atomia 7.0 is the update where the chemistry scenes look like a real lab and CI can prove it.

## What changed
- Real detailed 3D scenes in every mode: glossy PBR atoms with procedural surface detail and rim, lab bench
  and coloured glassware, periodic-table wall poster, ambient dust, shadows, ACES color pipeline fix,
  tier-gated bloom/DOF/vignette, deterministic framing.
- Atom & molecule detail: nucleus cluster (protons = Z, common-isotope neutrons), shell rings and moving
  electrons with highlighted valence shell, correct VSEPR angles, visible bond orders, collision-avoided
  labels, builder empty-state example hologram, caffeine gallery/quiz pieces.
- Living lab: pooled ambient dust, brighter state particles, reaction flame/bubbles/steam driven by engine
  outcomes plus a teaching timeline (scrub, pause, step), temperature/pressure spacing/speed model.
- Screenshot truth system: every CI screenshot has provenance and a sidecar JSON manifest with live census
  and metrics; pixel gates enforce plan §5.2 floors on canvas regions, animation delta, cross-scene diversity,
  census vs committed manifests, and four negative fixtures (plain circles, empty stage, flat UI, frozen rich)
  that must fail at every tier floor. Contact sheet artifact; push auto-refresh retired.
- UI & words: home shows three primary choices with all labs behind a quiet "More labs & today" disclosure;
  Comfortable/Compact spacing; creator corner links in About (Telegram @mozrd, Rubika @angosht0); copy lint;
  84-combo fa/en vertical-text regression (0 violations, 9,575 text elements).
- Engine depth: contracts documented in `docs/contracts-v7.md`, property tests with recorded seeds, perf
  report in `docs/perf-v7.md`, handover in `docs/handover-v7.md`, bug sweep in `docs/bug-sweep-v7.md`.

## Honest limits
- Chemistry is rule-based valence/bonds + curated data (118 elements, 85 compounds, 82 balanced reactions,
  19 missions); not quantum/ab-initio. VSEPR-inspired idealized layouts; phase boundaries use 1 atm reference
  points; sandbox instruments are teaching models.
- CI screenshots use SwiftShader software WebGL; GPU frame targets are reported with software stall ceilings.
  Windows runner screenshot parity was not added (Ubuntu-only CI); deterministic seed/camera/capture path is
  committed and documented as a known gap.
- NVDA/VoiceOver human session remains a manual checklist; automated a11y checks cover 52 screens / 2,519 controls.
- Installers are unsigned: signing secrets/store accounts are owner-only steps. Builds are produced by GitHub
  Actions and labelled unsigned.

## Verified counts
- 118 elements · 85 curated compounds · 82 balanced reactions · 19 missions / 6 chains · 819 bilingual strings.
- 72 test files / 304 tests; E2E beginner en+fa (first molecule 7.1 s en / 7.7 s fa); 62 desktop CI screenshots
  with sidecar manifests + contact sheet; a11y 52 screens / 2,519 controls; vertical-text 84 combos / 9,575
  elements / 0 violations.
