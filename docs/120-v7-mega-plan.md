# Atomia v7 — huge fix update plan (stages 70–79)

Status: queued. Written 2026-12-24 on Amin's order, on branch
`next-mega-update-docs`, while v6.0.0 is the current release on
`main` (head at queue time:
`5e51446abde8b1aa08dc60e3817122618d6c4d8b`, "docs: refresh CI
screenshots [skip ci]"). This plan does not start until a build
server is free **and** the Syntaxia v7 queue ahead of it has
claimed its server (see §16). Nothing in this file authorises
disturbing another project's agent, server, or settings.

Companion files:

- `docs/121-auto-continue-v7.md` — how the building agent works.
- `docs/stages/stage-70.md` … `docs/stages/stage-79.md` —
  executable stages, checkbox by checkbox.
- `prompts/master-prompt-v7.md` — the exact launch prompt.
- Earlier law still in force unless this plan explicitly
  supersedes it: `AGENTS.md`, `docs/110-v6-mega-plan.md`,
  `docs/06-rendering.md`, `docs/03-chemistry-engine.md`,
  `docs/07-i18n-accessibility.md`, `docs/visual-qa.md`,
  `docs/perf-v6.md`, `docs/audit-v6.md`, `docs/09-acceptance.md`.

---

## 0. The owner's order, in plain words

Amin checked the v6 screenshots on 2026-12-24 and said, in
effect: *this is about four plain 3D circles. No detail, no
aliveness, no effects. It looks like mockups, not a real awesome
chemistry lab.* He ordered a maximally awesome fix. Paraphrased
without softening:

1. **Real, detailed, living 3D chemistry scenes** — in the app
   itself, not only in marketing pictures. Detailed atoms and
   molecules with PBR/gloss materials, real bonds, readable
   labels, an environment around them, deliberate lighting,
   particles and effects, and animation that makes the scene
   feel alive.
2. **Screenshots and release images must show those real rich
   scenes.** Never plain circles, never mockups, never an empty
   stage with a token sphere. If a screenshot could be mistaken
   for a placeholder, it fails.
3. **Screenshot QA gates in CI that fail on empty/plain
   scenes**: pixel variance, colour, and detail checks, plus a
   human visual-review checklist. A plain-circle screenshot must
   turn CI red, mechanically, without anyone's opinion.
4. Lively, animated, spacious, tidy UI. Beginner-first, never
   more than 3 obvious choices in front of a beginner at once
   ("max 3").
5. Persian and English, RTL done properly.
6. A discreet creator corner: Amin, Telegram `@mozrd` (and
   Rubika `@angosht0` if it is already present in the app —
   keep it; do not add a billboard, do not remove what exists
   without recording it).
7. Remove AI-sounding marketing copy. Human, natural words.
8. Fix and permanently prevent the vertical-letter text bug
   class (text collapsing so letters stack one per line), with
   regression tests.
9. Exhaustive deep documentation (NetNegahban level or deeper),
   skills/tools named per stage, Rattle-style requires/ensures
   contracts, property-based tests.
10. Rust/fast where speed matters, weak-system adaptive quality,
    optimised, accessible, reduced-motion honoured.
11. Muse writes docs and supervises; the building agent writes
    code. Thinking level High. A stage is done only with a
    pushed commit, green CI, and PROGRESS evidence — never the
    agent's own claim.

If any later instruction in this plan conflicts with the list
above, the list above wins and the conflict gets recorded in
`DECISIONS.md` (create it if missing).

---

## 1. Non-negotiables (the short law)

| # | Rule | How it is measured |
|---|------|--------------------|
| 1 | No hero scene is plain circles: every default/hero scene has detailed atoms/molecules, bonds, labels, environment, lighting, particles/effects, animation | Scene manifest census (§3) + screenshot gates (§5) |
| 2 | Screenshots/release images show real rich scenes from the real app, captured by CI from the running build | Capture pipeline provenance (§5.1); no hand-made mockups, no stock renders |
| 3 | CI fails mechanically on empty/plain/flat screenshots | Pixel gates §5.2 with locked thresholds; a synthetic plain-circles fixture must fail (negative test) |
| 4 | Every release screenshot passes the visual-review checklist, signed in PROGRESS | §5.4 checklist per image, fa/en × light/dark |
| 5 | Beginner max 3 primary choices in any default state | Census test (§7.3) |
| 6 | Spacious, tidy, lively, animated UI; animation transform/opacity or GPU-cheap; reduced-motion honoured | Motion audit + frame budget (§7, §11) |
| 7 | No vertical-letter text anywhere, fa or en, RTL or LTR | Screenshot + DOM geometry regression (§8) |
| 8 | No AI-sounding marketing copy in app, README, release notes | Copy lint + human read-through (§9) |
| 9 | Creator corner present, discreet: Amin · Telegram `@mozrd` (+ Rubika `@angosht0` if already there) | E2E About test (§7.5) |
| 10 | Chemistry shown is correct: elements, bonds, charges, geometry, states, reactions | Engine contracts + property tests (§10); visual ≠ invented |
| 11 | Weak-system adaptive quality: rich on capable hardware, still correct and calm on weak hardware, never plain-broken | Tier matrix gates (§4.6, §11) |
| 12 | fa/en parity, RTL logical layout, WCAG AA, keyboard path, screen-reader names | §12 matrix, axe zero critical/serious |
| 13 | Every stage: pushed commit + green CI + PROGRESS evidence | Truth rule (§14) |
| 14 | No feature silently dropped; hiding ≠ deleting | Capability/mode census diff per stage |
| 15 | Old saves/projects/settings from v1–v6 open losslessly | Migration property tests (§10.4) |

Conflict order when rules fight: **data safety > chemistry
correctness > scene richness that a beginner can read > speed on
weak systems > animation > extra depth**. Richness never wins by
crowding: a busy unreadable scene fails rule 1 just as a plain
one does. Depth hides behind one quiet door and stays tested.

---

## 2. What v7 is, and what it is not

v6 shipped breadth: modes, periodic table, builder, reactions,
states, sandbox, gallery, quests, quiz, tiers, screenshots in
CI. What v6 did not prove is the thing Amin actually looked at:
the picture. The scenes read as a few smooth spheres on a stage.
v7 is the update where Atomia *looks like the lab it claims to
be* — and where CI can prove it without trusting anyone.

v7 **is**:

- A rendering and scene-craft update: materials, lighting,
  environment, particles, effects, animation, labels, camera.
- A truth-in-screenshots update: capture provenance, pixel
  gates, negative fixtures, signed visual review.
- A words-and-layout trust pass: human copy, vertical-text
  regression, max-3 census, creator corner.
- A contracts/property/perf/a11y hardening pass so richness
  does not cost correctness or weak-system usability.

v7 **is not**:

- Not a rewrite. Keep the existing stack and architecture
  unless a stage proves, with measurements in PROGRESS, that a
  piece cannot reach the bar; then replace that piece only.
- Not "more modes on the home screen". New power goes behind
  the quiet door unless a beginner needs it in 3 minutes.
- Not fake richness: no pre-rendered backdrop pretending to be
  the live scene, no screenshot-only detail that the app does
  not render, no generated marketing image passed off as the
  product. The screenshot is the app, at a named quality tier,
  in a named deterministic scene state.
- Not a reason to break saves, modes, or exports from v1–v6.

---

## 3. The scene law: what "detailed living 3D chemistry" means

### 3.1 Every hero scene, minimum census

A "hero scene" is any scene a user sees by default or that a
screenshot/release image shows: home, builder default, periodic
detail, reactions default, states default, sandbox default,
gallery preview, quest/quiz illustration scenes, About backdrop
if it shows chemistry. Each hero scene must declare a **scene
manifest** (data, committed, testable) and meet the census:

| Element | Minimum in a hero scene (default state) |
|---|---|
| Atoms | ≥ 8 atom instances across ≥ 3 elements, **or** a single detailed atom study (nucleus + shells/orbitals + labels, §3.2) |
| Bonds | ≥ 5 visible bonds where molecules are shown; bond order visible (single/double/triple/aromatic rendering differs, §3.3) |
| Labels | Element symbols on/near atoms, legible at capture size; molecule name/formula label in scene or adjacent UI |
| Environment | A place, not a void: bench/surface, backdrop depth, glassware or lab props, soft shadow catcher (§3.5) |
| Lighting | ≥ 3-point or HDRI-style environment lighting: key, fill/rim, ambient; specular highlight visible on atoms |
| Particles/effects | ≥ 1 ambient system (dust motes, vapour, bubbles, sparkle, electron motion) appropriate to the scene |
| Animation | Idle aliveness: rotation/bob/vibration/electron motion; two frames 1s apart differ measurably (§5.2) |
| Depth | Foreground/mid/background separation: depth of field or fog or layered props; not everything on one plane |

A scene that cannot meet the census for a real pedagogical
reason (e.g. a single-atom lesson) must say so in its manifest
(`censusWaiver` with reason) and compensate with detail depth
(shells, orbitals, annotations). Waivers are listed in
PROGRESS stage 70 and reviewed in stage 78; a waiver is never
"it was easier".

### 3.2 Atom detail

- Nucleus: clustered protons/neutrons (instanced spheres,
  distinct colours, slight jitter, slow rotation) for atom-study
  views; counts match the element (protons = Z always; neutrons
  = most common isotope, labelled as such).
- Electron shells/orbitals: shell rings or orbital clouds with
  moving electrons; shell occupancy matches the element's
  configuration for the elements the app teaches; valence shell
  visually distinct (colour/emphasis) because lessons use it.
- Materials: PBR — base colour per element (CPK-inspired,
  documented deviations), roughness/metalness per element class
  (metals glossier, gases softer), clearcoat or equivalent
  gloss where the renderer supports it, environment reflection
  so spheres read as physical objects, not flat discs.
- Surface detail: subtle procedural variation (noise-based
  roughness/bump) so a close atom is not a billiard ball;
  rim/fresnel light so silhouettes separate from background.
- Charge/ion state: visible badge/glow + label (`Na⁺`, `Cl⁻`),
  never colour alone.
- Labels: symbol sprites or HTML overlays that stay legible,
  face camera, do not clip through atoms, scale with distance
  within min/max bounds, fa/en where words appear (symbols are
  language-neutral).

### 3.3 Molecule and bond detail

- Bonds are geometry, not lines: cylinders (or equivalent)
  with material, end caps hidden inside atoms, correct length
  relative to atomic radii, double/triple bonds as parallel
  strands, aromatic as ring + inner circle/dashed rendering,
  dative/coordinate bond styled distinctly where taught.
- Geometry is chemically right: bond angles from VSEPR/geometry
  data (water bent ~104.5°, methane tetrahedral, CO₂ linear,
  ammonia pyramidal, benzene planar hexagon). A pretty wrong
  molecule fails.
- Lone pairs, partial charges (δ+/δ−), dipole arrows where the
  lesson needs them; each toggleable, default per mode.
- Space-filling, ball-and-stick, and stick representations
  where modes already offer them; switching keeps camera and
  selection; each representation meets the census.
- Vibration: bonds/atoms vibrate subtly (stretch/bend modes
  exaggerated for visibility, labelled as exaggerated in help
  text — honesty about scale, §9).

### 3.4 Effects and aliveness

- Particles: GPU/instanced, pooled, zero per-frame allocation;
  systems: ambient dust, rising bubbles in liquids, vapour/
  steam, reaction sparkle/heat shimmer, electron flow in
  bonding animations, precipitate settling, gas escape.
- Reaction effects: colour change, glow/heat, gas bubbles,
  precipitate, flame where chemically appropriate — driven by
  engine state, not decorative randomness. If the engine says
  no reaction, no fireworks.
- State scenes: solid lattice vibration, liquid flow/sloshing
  surface, gas expansion with fast particles; temperature
  control visibly changes particle speed/spacing.
- Transitions: atoms fly/snap into bonds with easing, molecules
  assemble/disassemble in steps a beginner can follow; every
  animation skippable, none blocks input > 300ms.
- Idle aliveness is quiet: slow rotation, gentle bob, electron
  motion, dust. It must not distract from reading, and it stops
  under reduced-motion and when the tab/window is hidden.

### 3.5 Environment and lighting

- A lab place: bench surface with material (matte, subtle
  reflection), backdrop with depth (gradient + soft shapes or
  shelving silhouettes), glassware props (flask, beaker, test
  tubes — transparent material with refraction approximation),
  a periodic-table poster or shelf hints where tasteful.
- Props are set dressing, not clutter: they frame the chemistry,
  stay out of the beginner's 3 choices, and are instanced/shared
  geometry so they cost almost nothing.
- Lighting rig per theme (light/dark): key light with shadows
  (soft, PCF or equivalent), rim light for separation, ambient/
  hemisphere fill, environment map (procedural or small HDR)
  for PBR reflections. Tone mapping (ACES or equivalent) +
  sRGB output; no blown-out whites, no crushed blacks in
  screenshots (checked in §5.2 histogram gates).
- Ground contact: soft shadow under molecules/props so nothing
  floats in a void (unless the scene is explicitly "in space"
  style, declared in the manifest).

### 3.6 Camera and composition

- Default camera frames the subject with headroom: subject
  bounding box 35–75% of frame width in hero scenes (measured
  in §5.2), rule-of-thirds-ish offset when UI panels share the
  screen, never dead-centre tiny, never cropped.
- Orbit/zoom/pan: inertia, min/max distance, no clipping into
  atoms, keyboard equivalent (§12), touch pinch where supported.
- Screenshot camera is a named deterministic preset per scene
  (position, target, fov, tier, time seed) so CI captures are
  comparable run to run.

---

## 4. Rendering architecture

### 4.1 Materials and shaders

- One material library: element materials generated from data
  (colour, roughness, metalness, clearcoat, emissive for
  excited states), bond material, glass, bench, backdrop,
  particle sprite. No per-scene ad-hoc colours.
- Shader budget: custom shader code only where it buys visible
  detail (fresnel rim, procedural surface noise, glass, heat
  shimmer); each custom shader has a fallback material for
  weak tiers and a screenshot at each tier proving it degrades
  gracefully, not to plain.
- Colour management end-to-end: linear workflow, tone mapping,
  theme-aware exposure; element colours stay recognisable in
  light and dark themes (contrast-checked against backdrop).

### 4.2 Geometry and instancing

- Atoms, nucleus particles, electrons, bonds, particles:
  instanced meshes / GPU buffers; draw calls budgeted (§11).
  A scene with 200 atoms must not be 200 draw calls.
- Sphere segment counts by tier and by screen size (LOD):
  hero atoms high, background atoms low; LOD switches must not
  pop visibly in animation (hysteresis or morph).
- Geometry shared and cached; scene teardown disposes GPU
  resources (leak test: mount/unmount ×50, memory stable).

### 4.3 Post-processing (tier-gated)

- Capable tiers: bloom (subtle, threshold high — glow on
  highlights/effects, not whole scene), vignette (gentle),
  depth of field for hero framing where it helps reading,
  FXAA/MSAA anti-aliasing.
- Weak tiers: post off, MSAA or FXAA only, richness carried by
  materials/lighting/geometry — a weak-tier screenshot must
  still pass the pixel gates (§5.2) at its tier thresholds.
  "Weak" never means "plain circles again".

### 4.4 Animation system

- One clock, delta-time based, pause on hidden, fixed-step
  physics-ish updates where determinism matters (screenshot
  seed), interpolation for render.
- Easing library shared with UI motion (§7.4); chemistry
  animations (bond formation, electron transfer, lattice melt)
  are data-driven timelines the engine can scrub/step for
  teaching.
- Zero allocation in the render loop (pooled vectors/matrices);
  verified by heap snapshot or allocation counter in perf tests.

### 4.5 Labels and overlays

- Label system: sprite or DOM overlay chosen per mode with
  measured cost; collision avoidance (labels do not overlap
  each other at default camera), leader lines where offset,
  min font size at capture resolution, fa/en text with correct
  shaping (Persian labels shaped, not broken letters).
- Labels are part of the census and the screenshot gates: a
  hero screenshot without legible labels fails (§5.4).

### 4.6 Adaptive quality tiers

Tiers (names may match existing v6 tiers; keep names stable):
**Ultra / High / Medium / Low** plus **Auto**.

| Knob | Ultra | High | Medium | Low |
|---|---|---|---|---|
| Pixel ratio cap | 2.0 | 1.5 | 1.25 | 1.0 |
| Sphere segments (hero) | 64 | 48 | 32 | 24 |
| Shadows | soft, 2048 | soft, 1024 | hard, 1024 | blob/fake or off* |
| Post | bloom+DOF+vignette | bloom+vignette | vignette | off |
| Particles | 100% | 70% | 40% | 15% (still present) |
| Environment props | full | full | reduced | bench+backdrop only |
| Label mode | rich | rich | plain | plain |

\* Low tier shadow may be a baked/blob shadow, but ground
contact must still read. Every tier keeps: PBR-ish materials
with specular highlight, bonds as geometry, labels, environment
(bench+backdrop minimum), ≥1 particle system, idle animation
(unless reduced-motion). Tier changes degrade *fidelity*, never
*scene completeness*. This is the anti-plain-circle guarantee
for weak systems.

- Auto tier: frame-time sampler (rolling p95), step down after
  sustained misses, step up cautiously with hysteresis, manual
  override always wins, choice persisted, tier shown in
  settings in plain words.
- Tier detection must not oscillate: min dwell 10s, one step at
  a time, logged in diagnostics.

### 4.7 Rust and speed

- Hot paths in Rust (existing Rust core / WASM where the stack
  already uses it): chemistry engine, geometry/layout solving,
  particle simulation stepping, screenshot metric computation
  (§5.2) if it runs in-repo tooling, census/manifest validation.
- TypeScript/UI stays for presentation; no per-frame JS↔WASM
  chatter: batched buffers, typed arrays, one call per system
  per frame at most.
- Benchmarks committed (`docs/perf-v7.md`): engine ops, scene
  build, particle step, label layout; regressions >10% need a
  written reason in PROGRESS.

---
## 5. Screenshot truth system (the gates Amin asked for)

### 5.1 Capture provenance

- All README/release screenshots are captured by CI (or a
  committed capture script) from the real running app in a
  named deterministic scene state: scene id, camera preset,
  quality tier, theme, language, viewport, animation seed/time.
- Each capture writes a sidecar JSON manifest next to the PNG:
  `{scene, tier, theme, lang, viewport, seed, appVersion,
  commit, census:{atoms,elements,bonds,labels,particles,
  props}, metrics:{...§5.2}}`. A screenshot without a manifest
  is not a release screenshot.
- No manual retouching, no compositing, no AI-generated or
  stock imagery in product screenshots. Cropping only by the
  capture viewport itself.
- Capture matrix (minimum): home, builder, periodic, periodic
  detail, reactions, states, sandbox, gallery × fa/en ×
  light/dark at High tier; plus builder at Ultra/Medium/Low
  (fa+en) to prove tiers stay rich; plus About (creator corner).
  Existing v6 filenames kept where possible so README links do
  not rot; new names added, old names never silently reused for
  a different scene.

### 5.2 Pixel gates (CI fails on plain scenes)

Computed on the captured PNG (and on the 3D canvas region
separately, so a rich UI cannot hide a plain canvas). Stage 70
measures v6 baselines and calibrates; stage 75 locks thresholds
at or above these floors. Thresholds may only move with
evidence recorded in PROGRESS — never lowered to make a plain
scene pass.

| Metric | Floor (High tier hero canvas) | Catches |
|---|---|---|
| Unique colours (quantised 5-bit/channel) | ≥ 800 | flat fills, few circles |
| Shannon entropy (luminance histogram) | ≥ 5.5 bits | empty/flat frames |
| Luminance std-dev | ≥ 28 (0–255 scale) | washed-out/plain |
| Edge density (Sobel, % pixels) | ≥ 2.5% | no detail/texture |
| Saturated-pixel share (S>0.25) | ≥ 8% | grey mockup look |
| Largest single flat colour share | ≤ 45% of canvas | void background |
| Highlight pixels (L>0.92) + shadow pixels (L<0.08) | both present, each 0.1–12% | no lighting range / blown out |
| Subject coverage (non-background bbox area) | 20–85% of canvas | tiny subject in void / cropped |
| Colour diversity (hue histogram bins >1%) | ≥ 6 bins | monochrome circles |
| Animation delta (two frames 1s apart, % pixels changed >8/255) | 0.5–40% | frozen scene / chaos |
| Cross-scene diversity (perceptual hash distance between hero scenes) | ≥ 12/64 bits pairwise | same mockup reused |

- Gates run per tier with tier floors (Low tier floors may be
  ~25% lower on colour/edge/particle-driven metrics, never on
  census, subject coverage, or flat-colour share).
- **Negative fixtures**: committed synthetic images — (a) four
  plain circles on a gradient (the v6 failure, recreated),
  (b) empty stage, (c) flat UI with blank canvas, (d) frozen
  rich scene (animation delta = 0) — must each FAIL the gates
  in CI. If a gate change lets a fixture pass, CI is red.
  This is the regression test for Amin's complaint itself.
- **Positive fixtures**: the approved v7 hero captures pass;
  thresholds are set from them with headroom for renderer
  variance across CI machines (measure on Ubuntu + Windows
  runners; use the looser machine's numbers minus margin).
- Metrics code is unit-tested (known images → known metrics)
  and property-tested (§10.3): e.g. adding detail never
  decreases entropy beyond tolerance; flat image always fails.

### 5.3 Census gates (scene manifest vs reality)

- The running app reports its live census (atoms, elements,
  bonds by order, labels visible, particle systems + counts,
  props, lights) through a test hook; CI asserts census ≥
  manifest minimums (§3.1) for every hero scene and tier.
- A screenshot whose manifest claims richness the live census
  does not confirm fails, even if pixels look busy. Pixels and
  census must agree; either alone can be gamed, together they
  are hard to fake.

### 5.4 Visual-review checklist (human, signed)

For every release screenshot, a reviewer (the building agent,
checked by supervision) records in PROGRESS, per image:

- [ ] Chemistry subject is obvious in 2 seconds; not circles
      on a void.
- [ ] Atoms glossy/PBR with visible highlight + rim; element
      colours distinct; labels legible at 100% zoom.
- [ ] Bonds visible as geometry; bond orders distinguishable
      where present.
- [ ] Environment present: bench/surface, backdrop depth,
      props; ground shadow/contact reads.
- [ ] Lighting: key/fill/rim separation; no blown whites or
      crushed blacks; theme-appropriate exposure.
- [ ] Particles/effects visible and appropriate (bubbles,
      vapour, electrons, dust) — not confetti noise.
- [ ] Composition: subject 35–75% frame width, headroom,
      nothing important cropped or hidden behind UI.
- [ ] UI: spacious, tidy, max 3 primary choices, no vertical
      text, fa shaping correct / en clean, creator corner only
      where intended (About).
- [ ] Copy human, no marketing voice (§9).
- [ ] "Would Amin call this a mockup?" — if yes or maybe, it
      fails. Redo the scene, not the checklist.

Contact sheets (all screenshots on one page, fa/en ×
light/dark × tiers) are generated in CI as artifacts and
linked in PROGRESS for stages 75, 78, 79.

### 5.5 Baselines and diffs

- Approved baselines committed; CI diffs new captures
  (perceptual diff with tolerance for particle/animation
  randomness via seed) and reports changed scenes. A baseline
  update requires the §5.4 checklist re-signed for changed
  images — baselines never auto-update silently.
- The v6 "refresh CI screenshots [skip ci]" auto-commit habit
  is retired for hero scenes: screenshots change only through
  reviewed commits that pass §5.2–§5.4. (Auto-refresh may keep
  non-hero diagnostic captures, clearly separated.)

---

## 6. Modes: every room in the lab gets a real scene

Each existing mode keeps its function; v7 gives each a hero
scene meeting §3.1 and a beginner path (§7). Stage 74 owns this
table; stage 70 audits current state against it.

| Mode | Hero scene (default state) | Aliveness |
|---|---|---|
| Home | A welcoming lab bench: water + CO₂ + methane molecules, flask with bubbling liquid, periodic poster backdrop | Gentle rotation, bubbles, dust, electron sparkle |
| Builder | The molecule being built, large, with ghost/snap hints, bond previews, element tray as physical-feeling chips | Snap-in animation, bond stretch feedback, success glow |
| Periodic | Table as a wall of element tiles with mini atom previews; selected element opens detailed atom study (nucleus/shells) | Tile hover lift, electron motion in detail |
| Reactions | Two reactants in glassware → products, with bubbles/heat/precipitate per engine | Reaction timeline, particle effects, colour change |
| States | Same substance as solid lattice / liquid / gas in three vessels or one morphing vessel, temperature slider | Lattice vibration, sloshing, gas expansion |
| Sandbox | Free bench: spawn atoms/molecules, gravity/temperature toys, no wrong answers | Physics-ish motion, collisions, trails (tier-gated) |
| Gallery | Curated molecules (caffeine, DNA fragment, benzene, NaCl lattice…) as museum pieces with labels | Slow turntable, spotlight |
| Quests/Quiz | Scene illustrates the question (real molecule, not clip-art circles) | Subtle idle; celebration effect on correct answer |

Rules for all modes: default state already rich (richness is
not unlocked by clicking), empty states still show the lab
environment with an inviting prompt, loading states show a
skeleton of the scene (not a blank void), error states keep
the scene and explain in plain words.

---

## 7. UI: lively, spacious, tidy, beginner max 3

### 7.1 Layout

- The 3D scene is the product: canvas-first, slim chrome,
  floating/collapsible panels that overlay without shrinking
  the canvas into a postage stamp. Panels: one at a time in
  beginner mode, Esc closes topmost, focus trapped in modal
  panels and returned to invoker.
- Spacious: generous padding tokens, no wall of controls;
  density setting (Comfortable default / Compact for experts)
  never changes what exists, only spacing.
- Tidy: one primary action per screen, consistent icon+label
  buttons, aligned grids, no orphan controls.

### 7.2 Liveliness

- Micro-animations: panel slide/fade, button press, tile lift,
  molecule snap, success celebration (small, tasteful),
  page/scene transitions that keep spatial orientation.
- Ambient life in UI chrome is restrained (subtle gradient
  shift, soft glow on primary action) — the scene carries the
  aliveness, chrome stays calm.
- All motion: transform/opacity (or GPU-cheap equivalents),
  120–350ms, shared easing tokens, interruptible, never
  blocking input, reduced-motion → fade/none (§12).

### 7.3 Beginner max 3 (measured)

- Census test: in each default state (home, each mode entry,
  first-run), count primary choices (buttons/cards/doors a
  beginner must choose between). ≤ 3. Everything else is
  behind one quiet "More / بیشتر" door, search, or contextual
  reveal after first success.
- First-run: one clear start ("Build a molecule / ساخت
  مولکول" style, final copy §9), language choice fa/en,
  nothing else competing. First success within 3 minutes
  without reading a manual (acceptance script, stage 78).
- Contextual tips: one at a time, anchored, dismissible,
  never covering the thing they explain, fa/en, covered by
  vertical-text regression (tips are narrow — where it bites).

### 7.4 Design tokens and identity

- Atomia keeps its own identity (element-colour accents, lab
  warmth), evolved — not a copy of sibling projects. Tokens
  for colour (light/dark), spacing, radius, shadow, motion,
  typography (fa + en font stacks with correct shaping).
- Dark theme is a night lab (deep backdrop, glowing atoms),
  light theme a bright lab (airy bench, soft shadows); both
  pass screenshot gates and contrast AA.

### 7.5 Creator corner

- In About (and only there, plus README credit line): small,
  quiet — "Amin · Telegram @mozrd" and, if already present in
  v6, "Rubika @angosht0" kept alongside. Stage 70 records what
  v6 actually shows; v7 keeps/regularises it, never enlarges
  it into a banner, never drops it.
- Links open externally, are keyboard-focusable, labelled for
  screen readers in fa/en.

---

## 8. Vertical-letter text bug: fix the class, prove it

The bug class: text collapsing into a one-letter-per-line
column (narrow container + word-break/overflow rules, flex
min-width traps, RTL logical-property mistakes, label sprites
with wrong measure). v7 treats it as a class, not an instance:

1. **Reproduce first** (stage 70): find every current instance
   across screens × fa/en × RTL/LTR × light/dark × window
   sizes (small/normal/large, 200% text scale). Screenshot +
   DOM geometry evidence in PROGRESS. If an instance cannot
   be reproduced, say so and still ship the prevention.
2. **Prevention by construction**: text primitives with
   min-inline-size floors, `overflow-wrap` policy tokens
   (never `break-all` on prose), flex/grid children
   `min-width: 0` discipline, logical properties everywhere,
   label measurement using shaped text width (fa shaping
   included), no fixed narrow widths on text containers.
3. **Regression tests** (CI, all must pass):
   - DOM geometry: for every visible text element in the
     screenshot matrix, assert width ≥ longest-word width and
     line count ≤ expected bound; a one-letter column fails
     mechanically.
   - Screenshot matrix fa/en × RTL/LTR × 3 sizes × 200% scale
     for home, builder, periodic, reactions, About, tips,
     dialogs; pixel-diff vs baselines + §5.2 gates.
   - Property test: random fa/en strings (long words, ZWNJ,
     mixed digits/Latin chemical symbols) in every text
     primitive never produce single-letter lines.
4. Chemical notation is LTR-isolated inside RTL text
   (`H₂O`, `CO₂`, charges) with bidi controls tested.

---

## 9. Words: human, natural, no AI-marketing voice

- Purge list (en + fa equivalents): "unlock", "seamless",
  "revolutionary", "cutting-edge", "delve", "elevate",
  "supercharge", "in today's fast-paced world", empty
  superlatives, triple-adjective stacks, exclamation spam.
  Copy lint in CI flags these in app strings, README,
  release notes; allowlist only with a recorded reason.
- Voice: a friendly teacher who likes chemistry. Short
  sentences. Concrete nouns. Persian that sounds like a
  person speaking Persian, not translated English; English
  that sounds like a person, not a brochure.
- Honesty in copy: exaggerated vibration/scale labelled as
  such; model limits stated plainly ("electrons don't really
  orbit like planets — this picture helps us count them");
  no claim the app does not keep (screenshots §5 are the
  proof standard for visual claims too).
- Every string fa+en in the same commit; catalogue parity
  test; missing translation = CI failure, never silent
  English fallback in Persian UI.
- README (en + fa): real screenshots (§5), plain description,
  how to run, creator credit line, honest limits. Release
  notes: what changed, in human words, with the new
  screenshots.

---

## 10. Contracts, property tests, chemistry correctness

### 10.1 Rattle-style requires/ensures

Every core module documents and, where the language allows,
enforces contracts. Minimum set:

| Module | Requires | Ensures |
|---|---|---|
| Scene builder | valid manifest; element ids known | census ≥ manifest; no NaN transforms; labels for every atom |
| Bond solver | atoms with valence data | bond orders legal; geometry angles within tolerance of data |
| Reaction engine | balanced-or-rejectable inputs | mass/charge conserved or explicit rejection; effects match outcome |
| Tier manager | frame samples | one-step changes, dwell ≥10s, manual override wins |
| Capture pipeline | deterministic scene state | manifest + metrics written; gates evaluated; no silent pass |
| Save/load | any v1–v6 save | lossless round-trip or explicit migration report |
| Label layout | camera + atoms | no label overlap at default camera; min size respected |
| Particle system | capacity, seed | pooled, bounded, deterministic under seed |

Contracts live next to code (doc comments / assertion helpers),
are listed in `docs/contracts-v7.md`, and each has at least
one test that would fail if the ensures clause broke.

### 10.2 Property-based tests (minimum)

- Chemistry: random valid molecules → valence legal, charge
  conserved, geometry angles sane, formula string round-trips
  (parse ∘ format = identity on canonical form).
- Engine: random reactions → atoms conserved; no NaN/∞ in
  energies/states; temperature monotonicity (hotter ⇒ faster
  particles / larger spacing in states scene data).
- Rendering data: random scenes → census counts match
  instanced buffer counts; transforms finite; LOD selection
  monotonic in distance; tier step function never jumps >1.
- Screenshot metrics: flat image always fails; adding detail
  (noise/edges) moves metrics monotonically within tolerance;
  plain-circles fixture always fails at every tier floor.
- Text: random fa/en strings in primitives → no
  single-letter lines (§8); catalogue parity fa=en keys.
- Persistence: random saves → round-trip equality; corrupted
  save → graceful error, never crash or silent data loss.
- Use the repo's existing property-test library if present;
  else add one (fast-check / proptest as stack-appropriate),
  seeds recorded, counterexamples become regression tests.

### 10.3 Test pyramid and CI

- Unit + property (fast, every push), integration (scene
  census, capture pipeline), e2e/screenshot matrix (Playwright
  or existing harness), perf gates (§11), a11y axe (§12),
  copy lint (§9), text-geometry (§8), pixel gates (§5.2).
- Heavy work on GitHub Actions, not the small build server.
  CI must be green on the docs branch (via its PR) before the
  queue is armed, and green on `main` for every stage.
- Flaky test = bug: quarantine only with an issue note in
  PROGRESS and a fix within the same stage; never delete a
  failing gate to go green.

### 10.4 Data safety

- Saves/settings/projects from v1–v6 open in v7; migration
  tests with fixture saves per version; autosave/atomic write
  discipline kept; export formats unchanged unless versioned.

---

## 11. Weak-system budgets (gates, not wishes)

Reference weak system: 2-core CPU, 4GB RAM, integrated
graphics, HDD-class storage. Stage 70 records v6 baselines;
v7 must not regress beyond tolerance, and stage 78 shows
improvement or a written evidence-based waiver.

| Budget | Gate |
|---|---|
| Cold start to interactive scene | ≤ v6 baseline, target −10% |
| Idle RAM (home scene) | ≤ v6 + 5% |
| Idle CPU (scene open, no input, 60s) | ~0; no loops when hidden/idle-paused |
| Frame p95, High tier, builder 100 atoms, 4× CPU throttle | ≥ 30fps (p95 ≤ 33ms) |
| Frame p95, Low tier, same scene, weak profile | ≥ 30fps |
| Draw calls, hero scene | ≤ 120 High / ≤ 60 Low |
| Scene switch (mode change) | ≤ 800ms to first rich frame |
| Screenshot capture (per scene, CI) | ≤ 20s incl. metrics |
| Bundle/installer size | ≤ v6 + 8%, reported honestly |
| Render-loop allocations | zero per frame (counter-verified) |

Richness that breaks these budgets gets optimised (instancing,
LOD, shader simplification, asset compression), not excused.
Pretty must never mean slow on the machines Amin's users have.

---

## 12. Accessibility and i18n

- WCAG 2.2 AA: contrast both themes, visible focus, full
  keyboard path (orbit/zoom/select/bond via keyboard),
  screen-reader names fa/en, aria-live polite for results,
  targets ≥ 40px on beginner surface, 200% text scaling.
- **Reduced motion**: OS setting + in-app toggle; idle
  animation off, transitions fade, particles static or off,
  reaction timelines step manually; screenshots at
  reduced-motion still pass census (scene complete, just
  still — animation-delta gate waived by manifest flag).
- Colour is never the only signal: element identity also by
  label, charge by badge, bond order by geometry, state by
  label + motion pattern.
- RTL: logical properties, mirrored directional icons only,
  numbers/formulas LTR-isolated, Jalali dates in fa where
  dates show, Persian digits policy consistent and documented.
- Axe zero critical/serious on every screen in the matrix.

---

## 13. Skills and tools per stage

Stage files name the skills/tools to use, drawn from the
repo's `.opencode/skills` set (stage-runner always; plus as
relevant: architecture-guardian, bug-hunter, test-engineer,
cute-ux-guardian, accessibility-checker, i18n-rtl-checker,
docs-examples-writer, performance-optimizer, security-auditor,
release-manager, growth-community) and tools (Playwright/
existing e2e harness, screenshot metrics script, property-test
library, Rust benches, axe). If a named skill is missing on
the build server, the agent recreates it from the repo copy or
records the gap in PROGRESS — it does not silently skip the
discipline. New v7 skills to add if absent:
`scene-craft` (materials/lighting/composition checklist §3),
`screenshot-truth` (§5 gates/fixtures/checklist),
`copy-humaniser` (§9 purge list + voice).

---

## 14. Stages, evidence, and the truth rule

| Stage | Title |
|---|---|
| 70 | Truth audit v7: plain-scene evidence, census, baselines, copy/vertical-text/creator inventory |
| 71 | Rendering foundation: PBR materials, lighting rig, environment, post, adaptive tiers |
| 72 | Atom & molecule detail: nucleus/shells, bonds, geometry, labels, charges |
| 73 | Living lab: props, particles, effects, reaction/state animation |
| 74 | Mode hero scenes: home/builder/periodic/reactions/states/sandbox/gallery/quests |
| 75 | Screenshot truth system: capture provenance, pixel gates, negative fixtures, baselines |
| 76 | UI & words: lively spacious max-3, fa/en RTL, vertical-text regression, creator corner, copy purge |
| 77 | Engine depth: contracts, property tests, Rust speed, perf/a11y/reduced-motion gates |
| 78 | Acceptance: beginner script, visual review of every screenshot, tier/RTL/a11y matrix, bug sweep |
| 79 | Release 7.0.0: version, assets, real screenshots in README/release, checksums, human notes |

Truth rule: a stage is done **only** with pushed commit on
`main` + green CI with run links + PROGRESS entry carrying
real evidence (SHA, CI test counts, screenshot paths +
manifest metrics, census numbers, budget numbers, checklist
sign-offs where required). The agent's claim alone is never
evidence. Numbers are never inflated; stubs are never shipped
as features; screenshots/benchmarks CI did not produce are
never claimed. Work rules: small steps, short reasoning, tests
often, fix red CI first, stuck >30min on one bug → note in
PROGRESS, move on, return later. Never force-push, never
delete repo/user data, never change server/auto-pause
settings, never disturb other agents. Owner-only blockers
(signing secrets, store accounts): finish everything else,
record honestly, continue.

---

## 15. Risks and honest unknowns

| Risk | Mitigation |
|---|---|
| Rich scenes slow on weak systems | Tiers §4.6, budgets §11, instancing/LOD, Low still complete |
| Pixel gates flaky across CI GPUs | Deterministic seed/camera, tier floors, calibrate on both runners, headroom margins |
| Gates gamed by busy noise | Census agreement §5.3 + visual checklist §5.4 + negative fixtures |
| PBR/post unavailable in current renderer path | Stage 70 spike with evidence; fallback materials still glossy; replace piece only if proven |
| fa labels shaping in 3D sprites | DOM overlay option §4.5, shaping tests §8 |
| Richness becomes clutter, beginner lost | Census max-3 §7.3, composition rules §3.6, beginner script stage 78 |
| Screenshot baselines churn | Seed determinism, perceptual tolerance, reviewed updates only §5.5 |
| Queue wait makes docs stale | Stage 70 re-audits truth at launch; merge docs only, re-verify main head |
| Signing secrets owner-only at release | Ship unsigned honestly labelled as before; record blocker, never fake signing |

Unknowns stage 70 must answer with evidence: current census
per hero scene (how plain is it, in numbers), current pixel
metrics per screenshot, renderer capabilities (PBR/post/
instancing present?), where vertical-text instances live, how
much AI-voice copy exists (count), what the creator corner
currently shows, v6 perf baselines on the throttled profile.

---

## 16. Queue and launch rules (how v7 starts)

At queue time (2026-12-24) every build server is busy or
queued: moz1 with NetNegahban, moz2 with Physia, Muse's server
with Pythonia v7, app-01 with BotForge v6, and **Syntaxia v7
queued next** ahead of Atomia. Atomia waits its turn; it does
not push anyone aside.

- These docs live on branch `next-mega-update-docs` until
  launch. CI must be green on the branch (via its pull
  request) before the queue is considered armed.
- A 15-minute queue/watch checks server state **server-side**
  (agent processes, working directories, logs) plus GitHub
  (commits/CI/PROGRESS/releases). GitHub alone is not proof a
  server is free.
- **Collision rule (Syntaxia first):** Atomia may claim a
  server only after the Syntaxia v7 queue has claimed one —
  i.e. evidence that Syntaxia's watch/agent has launched (its
  docs merged to its `main`, agent process alive on a named
  server, stage 70 underway) — **and** a *different* server is
  verified free (previous project's final stage pushed + CI
  green + PROGRESS + release, and no agent for it still
  working there). If Syntaxia's state is ambiguous, Atomia
  waits. Waiting is correct behaviour, not a failure.
- Candidate servers: whichever of Muse's server / app-01 /
  moz1 / moz2 verifiably frees under the rule above, provided
  launching there disturbs no running agent. `kumo-moz` on
  moz1 is never touched. moz1/moz2 auto-pause (30min) is
  never changed.
- On the first eligible server, in the same watch run: merge
  `next-mega-update-docs` into `main` (docs conflicts only;
  keep all prior PROGRESS evidence), push, verify on GitHub,
  launch the building agent at High
  (`tokenrouter-free/deepseek-v4.1-flash-1214-free#high`) with
  `prompts/master-prompt-v7.md`, verify the agent is alive and
  working on stage 70 server-side, notify Amin in concise
  Persian.
- After launch the same watch becomes supervision: every
  15 minutes check the server agent itself + GitHub commits/
  CI; red CI → read the log and force fix-first in the same
  run; dead/idle/stuck-thinking >20min → restart/continue at
  High with small-steps instruction; stage done only as §14;
  notify Amin in concise Persian on start, problem+fix, and
  completion; remove the watch only after stages 70–79 **and**
  Release 7.0.0 are verified by evidence **including real
  rich screenshots passing §5**.
