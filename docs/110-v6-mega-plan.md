# Atomia v6 Mega Plan — Living Colorful 3D Lab, Spacious & Simple (stages 60-69)

Owner: Amin. Creator corner: Amin — Telegram @mozrd — Rubika @angosht0.
Repo: https://github.com/khiyarusa/Atomia (public). Queued while v5 (stages 50-59) finishes; do NOT start until v5 verified complete (pushed + CI green + PROGRESS + release) and these docs are merged to main.

## 0. The user's order (verbatim intent)
Every project must become: tidier, cleaner, lighter, optimized, stronger, more advanced, very lively UI, many active graphic animations, spacious and uncluttered, beautiful and professional. For Atomia specifically: a true colorful animated 3D chemistry lab that a total beginner opens and immediately plays with, while the chemistry stays honest and the app stays smooth on weak systems.

## 1. Non-negotiable rules
- Building agent does ALL programming. Muse only writes docs/supervises. Never ask Muse to code.
- Thinking level: High. Model: tokenrouter-free/deepseek-v4.1-flash-1214-free#high.
- Heavy builds/tests/screenshots/installers run on GitHub Actions, never heavy local builds on moz1 (weak box, shared with Pythonia agent).
- NEVER touch ~/kumo-moz. NEVER change autoPauseMin (stays 30). Do not disturb the Pythonia agent/processes on moz1.
- A stage is DONE only with: pushed commit on main + green CI for that commit + PROGRESS.md evidence line (stage, commit SHA, CI run link/id, test count, screenshot/perf artifact names). Agent claims alone count for nothing.
- One stage = at least one focused commit. Do not batch stages. Do not skip ahead. Do not start stage N+1 while stage N CI is red.
- If CI is red: fix forward on main with small commits, read the actual failing log, never disable/skip/weaken a test to go green, never lower a perf/screenshot threshold without documenting measured evidence in PROGRESS.md.
- Honest chemistry only: valence/bond rules + hand-authored known compounds/reactions database. NO quantum claims, NO invented compounds presented as real, NO auto-generated filler counts. Unknown = say unknown in plain language.
- No inflated numbers: every count in UI/README/PROGRESS (compounds, reactions, missions, quizzes, elements) must be computed from real data or hand-verified, with a test asserting it.
- Spacious and uncluttered beats feature-dense: if a screen needs explaining, simplify the screen. Max 3 primary choices on home; advanced controls hidden until needed (progressive disclosure), never deleted power.
- Lively animated UI everywhere it helps understanding or delight: purposeful motion, 150-400ms UI transitions, spring physics for atoms/bonds, animated state changes. Motion must respect prefers-reduced-motion and a weak-system tier that reduces particles/effects, never core clarity.
- Colorful true 3D lab: glossy instanced WebGL atoms/bonds/glassware, soft shadows, depth, lighting. No crude flat canvas circles as the main lab. Adaptive quality tiers for weak systems are mandatory, not optional.
- Persian (fa, full RTL) + English (en, LTR) complete parity: every string through i18n, no hard-coded UI text, numbers/dates localized, chemistry symbols/formulas stay LTR-isolated inside RTL text.
- Accessibility is a gate, not polish: full keyboard path, visible focus, screen-reader narration of lab state, contrast AA, color never the only signal (shape/label/pattern too).
- Creator corner must remain: Amin, Telegram @mozrd, Rubika @angosht0.
- Do not break saved data: migrate/version any persisted state, test loading v5 saves, never silently wipe user creations/gallery.
- Security/privacy: no new network calls, no telemetry, no secrets in repo, no eval of user content, sanitize imported/shared files.

## 2. What v6 is / is not

- IS: declutter + animation + depth pass on the real v5 codebase; same 8 modes, far clearer entry, far livelier motion, deeper hand-authored chemistry, measured perf.
- IS: spacious — whitespace is a feature; fewer visible controls, bigger targets, one primary action per screen.
- IS: animated everywhere purposefully — entrance stagger, spring snaps, living molecules, particle reactions, animated gauges, celebration moments.
- IS NOT: a rewrite from scratch, new framework, AI features, accounts/cloud, monetization, quantum simulation claims, or feature-count inflation.
- IS NOT: more clutter. Any new visible control must remove/merge/hide another or justify itself in declutter-v6.md.

## 3. The 8 modes (simplified entry, deep inside)

### 3.1 Molecule Builder
- Entry: one colorful card on home grid + command palette.
- Core: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.
- Beginner rule: first screen of the mode shows ONE obvious action; advanced controls behind a clearly labeled 'More / بیشتر' disclosure.
- Animation: entrance stagger, state-change motion, success celebration, invalid-action teaching shake (never harsh).
- Honesty: data-driven outcomes only; unknown stated plainly fa/en.

### 3.2 Reactions
- Entry: one colorful card on home grid + command palette.
- Core: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.
- Beginner rule: first screen of the mode shows ONE obvious action; advanced controls behind a clearly labeled 'More / بیشتر' disclosure.
- Animation: entrance stagger, state-change motion, success celebration, invalid-action teaching shake (never harsh).
- Honesty: data-driven outcomes only; unknown stated plainly fa/en.

### 3.3 Periodic Table
- Entry: one colorful card on home grid + command palette.
- Core: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.
- Beginner rule: first screen of the mode shows ONE obvious action; advanced controls behind a clearly labeled 'More / بیشتر' disclosure.
- Animation: entrance stagger, state-change motion, success celebration, invalid-action teaching shake (never harsh).
- Honesty: data-driven outcomes only; unknown stated plainly fa/en.

### 3.4 Missions / Quests
- Entry: one colorful card on home grid + command palette.
- Core: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.
- Beginner rule: first screen of the mode shows ONE obvious action; advanced controls behind a clearly labeled 'More / بیشتر' disclosure.
- Animation: entrance stagger, state-change motion, success celebration, invalid-action teaching shake (never harsh).
- Honesty: data-driven outcomes only; unknown stated plainly fa/en.

### 3.5 Quizzes
- Entry: one colorful card on home grid + command palette.
- Core: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.
- Beginner rule: first screen of the mode shows ONE obvious action; advanced controls behind a clearly labeled 'More / بیشتر' disclosure.
- Animation: entrance stagger, state-change motion, success celebration, invalid-action teaching shake (never harsh).
- Honesty: data-driven outcomes only; unknown stated plainly fa/en.

### 3.6 Gallery
- Entry: one colorful card on home grid + command palette.
- Core: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.
- Beginner rule: first screen of the mode shows ONE obvious action; advanced controls behind a clearly labeled 'More / بیشتر' disclosure.
- Animation: entrance stagger, state-change motion, success celebration, invalid-action teaching shake (never harsh).
- Honesty: data-driven outcomes only; unknown stated plainly fa/en.

### 3.7 Free Sandbox / Physics
- Entry: one colorful card on home grid + command palette.
- Core: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.
- Beginner rule: first screen of the mode shows ONE obvious action; advanced controls behind a clearly labeled 'More / بیشتر' disclosure.
- Animation: entrance stagger, state-change motion, success celebration, invalid-action teaching shake (never harsh).
- Honesty: data-driven outcomes only; unknown stated plainly fa/en.

### 3.8 Temperature & Pressure Lab
- Entry: one colorful card on home grid + command palette.
- Core: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.
- Beginner rule: first screen of the mode shows ONE obvious action; advanced controls behind a clearly labeled 'More / بیشتر' disclosure.
- Animation: entrance stagger, state-change motion, success celebration, invalid-action teaching shake (never harsh).
- Honesty: data-driven outcomes only; unknown stated plainly fa/en.

## 4. Visual & motion direction
- Palette: deep lab backdrop (day: airy light with colorful accents; dark: rich navy) + 8 mode hues + CPK-inspired element colors; gradients used as light, not noise.
- Materials: glossy atoms (clearcoat-look cheap shader), glass glassware (fresnel), soft shadows, subtle bloom only on high tier.
- Motion tokens: durations 120/200/320/480ms; springs for snap/settle/celebrate; stagger 30-50ms; idle float/breathe very subtle; all reduced-motion aware.
- Layout: max-width content, 24-48px section gaps, cards with 20-28px padding, min 44px targets, no dense toolbars.
- Typography: large friendly headings, 15-17px body, generous line-height, fa+en parity, formulas in mono/tabular.
- Every screen screenshot-reviewed in CI (fa/en, light/dark, weak/high, desktop/small/mobile). Ugly = bug.

## 5. Performance budgets (enforced in CI, stage 67)

| Metric | Weak tier | Mid | High |
|---|---|---|---|
| Frame p95 (builder, 60 atoms) | <=33ms | <=20ms | <=16.7ms |
| Draw calls per mode | <=60 | <=120 | <=200 |
| Particles alive cap | 500 | 2000 | 6000 |
| JS bundle gzip initial | <=450KB total initial, modes lazy | same | same |
| Time to interactive (CI profile) | <=3.5s | <=2.5s | <=2s |
| Heap growth 5-min soak | <=30MB | <=30MB | <=40MB |
| Mode switch | <=300ms perceived (skeleton instant) | same | same |

Budgets may only change with measured evidence + PROGRESS note. Weak tier = integrated GPU / old laptop profile in CI; document exact profile.

## 6. Chemistry honesty contract
- Valence/bond/charge rules engine is the law; UI never allows presenting an invalid structure as a real compound.
- Known compound/reaction = hand-authored data entry with fa/en names, plain explanation, source note. Generated permutations are NOT content.
- Unknown structure/reaction: friendly plain message + what to try; never invented name/properties.
- No quantum/orbital claims; if orbitals mentioned educationally, label as simplified model.
- Safety notes on hazardous substances/reactions; no instructions facilitating harm.
- Counts in UI/README computed from data + asserted by tests.

## 7. Stage map

- Stage 60: Truth audit of v5 + declutter inventory + frozen baselines — Know exactly what v5 really is before touching it; freeze measurable baselines so v6 improvement is provable, not vibes. (docs/stages/stage-60.md)
- Stage 61: Design system 3.0: spacious, colorful, animated everywhere — One coherent lively design language: generous whitespace, big touch targets, springy motion tokens, color with meaning. (docs/stages/stage-61.md)
- Stage 62: Home + simplified entry: 3 choices, 8 modes without clutter — A beginner opens Atomia and instantly knows what to do; all 8 modes reachable in one tap without a wall of buttons. (docs/stages/stage-62.md)
- Stage 63: Animated 3D lab core: atoms, bonds, dragging that feels alive — The heart: glossy colorful atoms you grab, drag, snap; bonds spring; invalid attempts teach instead of punishing. (docs/stages/stage-63.md)
- Stage 64: Reactions, states, sandbox: particles, glassware, living T/P — Chemistry you can watch: mixing, bubbling, heating, freezing — animated honestly, pooled GPU particles, weak-system safe. (docs/stages/stage-64.md)
- Stage 65: Chemistry depth, honest and hand-authored — More real chemistry, zero fake: compounds, reactions, elements, explanations a teacher would approve. (docs/stages/stage-65.md)
- Stage 66: All 8 modes deepened + unified progression — Each mode feels complete, connected, and rewarding; progress carries across modes without clutter. (docs/stages/stage-66.md)
- Stage 67: Performance & lightness: weak systems first — Beautiful on a strong PC, smooth on a weak laptop: budgets enforced in CI, not hoped for. (docs/stages/stage-67.md)
- Stage 68: fa/en parity, accessibility, hostile QA, screenshot proof — Persian RTL flawless, English flawless, keyboard/screen-reader complete, hostile inputs cannot break it. (docs/stages/stage-68.md)
- Stage 69: Release 6.0.0: polish, docs, installers, handover — Ship it: version bump, changelog, README fa/en with real screenshots, installers via CI, clean handover. (docs/stages/stage-69.md)

## 8. Quality gates every stage
1. Typecheck + lint clean.
2. Unit/integration tests green, count recorded, no skipped-without-reason.
3. Data validation green (compounds/reactions/missions/elements).
4. Screenshot diffs reviewed (new baselines only with justification).
5. Perf budget check for touched modes.
6. fa/en key parity + RTL smoke.
7. A11y axe clean on touched screens + keyboard walk note.
8. Commit pushed, CI green for that SHA, PROGRESS.md evidence line. Only then next stage.

## 9. Acceptance (v6 done means ALL true)
- Beginner: home -> builds H2O unaided <3 minutes; names what each of 8 modes does from cards alone.
- Spacious: control-count per screen at/under stage-60 targets; screenshots prove whitespace, no dense walls.
- Alive: every mode has purposeful animation; atoms/bonds/reactions/T-P visibly animated; reduced-motion respected.
- Beautiful/professional: screenshot set fa/en light/dark reviewed; consistent design system; no placeholder art.
- Honest chemistry: audit-v6 chemistry section closed; counts asserted; unknown stays unknown.
- Light/optimized: perf budgets green in CI incl. weak tier + soak; bundle budget green; installers built on GitHub Actions.
- Stronger/advanced: deeper hand-authored content, cross-mode progression, command palette, import/export — without clutter.
- Release 6.0.0 tagged/published or exact owner signing blocker documented with artifacts.

## 10. Risks & mitigations
- Animation jank on weak systems -> tier system + particle caps + FPS watchdog from stage 63, budgets stage 67.
- Scope creep/clutter relapse -> declutter inventory + control budgets + one-primary-action rule.
- Fake chemistry creep -> honesty contract + data gates + audit stage 60/65.
- Shared moz1 box (Pythonia agent) -> heavy work on GitHub Actions, light local commands, never touch kumo-moz/autoPause.
- Agent stalls/model drops -> supervisor watch restarts High session; stage evidence only via pushed+CI+PROGRESS.
- WebGL variance CI vs real GPU -> deterministic screenshots + tolerance + fallback 2D lab tested.

## 11. Per-mode detailed requirements matrix

### Molecule Builder

- **Entry & first action**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.
- **Layout & spacing**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.
- **Animation list**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.
- **Chemistry/data honesty**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.
- **fa/en copy needs**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.
- **Keyboard & screen reader**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.
- **Weak-tier behavior**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.
- **Empty/error/loading states**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.
- **Tests required**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.
- **Screenshot proof**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: drag atoms from a spacious tray, snap bonds with ghost preview + spring settle, live formula/name/valence feedback, undo/redo, save to gallery.

### Reactions

- **Entry & first action**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.
- **Layout & spacing**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.
- **Animation list**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.
- **Chemistry/data honesty**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.
- **fa/en copy needs**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.
- **Keyboard & screen reader**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.
- **Weak-tier behavior**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.
- **Empty/error/loading states**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.
- **Tests required**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.
- **Screenshot proof**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: pick reactants, animated mixing in 3D glassware, honest known-reaction results or plain 'no known reaction', energy/temperature visual cues without fake numbers.

### Periodic Table

- **Entry & first action**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.
- **Layout & spacing**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.
- **Animation list**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.
- **Chemistry/data honesty**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.
- **fa/en copy needs**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.
- **Keyboard & screen reader**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.
- **Weak-tier behavior**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.
- **Empty/error/loading states**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.
- **Tests required**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.
- **Screenshot proof**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: 118 real elements, colorful group families, animated spotlight/zoom to element, plain-language facts, tap element -> add to builder.

### Missions / Quests

- **Entry & first action**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.
- **Layout & spacing**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.
- **Animation list**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.
- **Chemistry/data honesty**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.
- **fa/en copy needs**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.
- **Keyboard & screen reader**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.
- **Weak-tier behavior**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.
- **Empty/error/loading states**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.
- **Tests required**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.
- **Screenshot proof**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: guided goals with ghost target molecule in 3D, step hints, celebration animation, difficulty ramp, no dead ends.

### Quizzes

- **Entry & first action**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.
- **Layout & spacing**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.
- **Animation list**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.
- **Chemistry/data honesty**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.
- **fa/en copy needs**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.
- **Keyboard & screen reader**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.
- **Weak-tier behavior**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.
- **Empty/error/loading states**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.
- **Tests required**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.
- **Screenshot proof**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: visual 3D clue questions, instant animated feedback, explanation after every answer, streaks without punishment.

### Gallery

- **Entry & first action**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.
- **Layout & spacing**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.
- **Animation list**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.
- **Chemistry/data honesty**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.
- **fa/en copy needs**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.
- **Keyboard & screen reader**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.
- **Weak-tier behavior**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.
- **Empty/error/loading states**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.
- **Tests required**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.
- **Screenshot proof**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: user creations as living 3D thumbnails (turntable on hover/focus), share card export, rename/duplicate/delete with undo.

### Free Sandbox / Physics

- **Entry & first action**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.
- **Layout & spacing**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.
- **Animation list**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.
- **Chemistry/data honesty**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.
- **fa/en copy needs**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.
- **Keyboard & screen reader**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.
- **Weak-tier behavior**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.
- **Empty/error/loading states**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.
- **Tests required**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.
- **Screenshot proof**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: atoms bouncing/colliding in a glass box, gravity/temperature sliders, pooled GPU particles, pause/slow-motion.

### Temperature & Pressure Lab

- **Entry & first action**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.
- **Layout & spacing**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.
- **Animation list**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.
- **Chemistry/data honesty**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.
- **fa/en copy needs**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.
- **Keyboard & screen reader**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.
- **Weak-tier behavior**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.
- **Empty/error/loading states**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.
- **Tests required**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.
- **Screenshot proof**: implement per stage docs; verify in CI screenshots/tests; record evidence in PROGRESS. Core reminder: living T/P controls, state changes (solid/liquid/gas) animated honestly for known substances, gauges that move smoothly.

## 12. Definition of done (repeat, because agents forget)
- A stage is DONE only with: pushed commit on main + green CI for that commit + PROGRESS.md evidence line (stage, commit SHA, CI run link/id, test count, screenshot/perf artifact names). Agent claims alone count for nothing.
- One stage = at least one focused commit. Do not batch stages. Do not skip ahead. Do not start stage N+1 while stage N CI is red.
- If CI is red: fix forward on main with small commits, read the actual failing log, never disable/skip/weaken a test to go green, never lower a perf/screenshot threshold without documenting measured evidence in PROGRESS.md.
## 13. Screen-by-screen specification (all screens, no exceptions)

### Screen: Home

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Molecule Builder

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Reactions

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Periodic Table

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Missions map

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Mission play (builder variant)

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Quizzes hub

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Quiz play

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Gallery

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Gallery detail

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Free Sandbox

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Temperature & Pressure Lab

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Settings

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Help / shortcuts

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Creator corner / About

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Command palette

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: First-run tour

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Element detail panel

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Compound detail panel

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.

### Screen: Share/export dialog

- Purpose in one plain sentence fa/en; one primary action visually dominant.
- Layout sketch described in text: regions, max-width, gaps, what is above the fold at 1280x800 / 800x600 / 390x844.
- Visible controls inventory with budget count; advanced controls and their disclosure trigger.
- Entrance animation: stagger order, duration token, reduced-motion fallback.
- Idle/ambient animation: what moves gently, cost tier, pause conditions.
- Interaction animations: hover/press/focus/drag/drop/success/error for each control.
- Empty state: illustration/animation, plain text, one next action.
- Loading state: skeleton shape, shimmer, plain progress words, timeout message.
- Error state: plain cause, recovery action, diagnostics copy, no dead end.
- Keyboard path: tab order, shortcuts, Esc behavior, focus return after dialogs.
- Screen reader: heading structure, labels, live-region announcements for dynamic changes.
- fa RTL specifics: mirroring, icon direction, formula bidi isolation, Persian digits.
- en LTR specifics: copy length overflow, pluralization, date/number formats.
- Weak-tier behavior: which effects reduce, clarity preserved, FPS target.
- Data honesty: every number/name shown traced to data source; unknown handling.
- Persistence: what saves, migration from v5, corrupt-data recovery.
- Tests: unit, integration, screenshot states (default/empty/error/loading/success).
- Acceptance: beginner can state screen purpose + do primary action unaided.
## 14. Animation catalog (each: token, duration, easing/spring, reduced-motion, weak-tier, test)

- **home hero molecule turntable**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **home ambient floating atoms**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **mode card stagger entrance**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **mode card hover lift+visual play**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **primary CTA press squash**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **button hover glow**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **toggle slide+morph**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **slider fill+value bubble**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **tab indicator slide**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **dialog scale/fade in**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **toast slide+progress bar**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **tooltip fade/rise**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **skeleton shimmer**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **tour spotlight move**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **command palette open/results stagger**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **atom tray drag ghost**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **atom drop snap spring**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **bond ghost stretch**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **bond snap settle wobble**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **invalid valence shake**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **charge halo pulse**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **molecule idle breathe**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **thermal jiggle (T-linked)**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **camera damped orbit**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **auto-frame camera flight**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **formula token change tween**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **known-compound celebration banner**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **confetti atoms celebration**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **delete pop**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **undo/redo state morph**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **tidy auto-layout rearrangement**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **pour liquid stream**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **mixing swirl**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **bubbles rising**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **steam particles**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **frost creep**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **exothermic glow pulse**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **state change melt morph**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **state change boil expansion**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **gauge needle/fill tween**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **sandbox collision flash**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **sandbox trails**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **periodic family color wave**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **element spotlight zoom**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **element fly-to-tray**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **mission node unlock pop**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **mission path progress draw**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **ghost target pulse**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **star rating fill stagger**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **quiz correct bounce**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **quiz wrong gentle shake**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **quiz explanation slide**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **gallery thumbnail turntable on hover**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **gallery delete undo toast**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **badge unlock shine**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **daily streak flame**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **quality tier change notice**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **theme light/dark crossfade**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **language fa/en layout transition**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **focus ring animated**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **scroll reveal sections**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
- **share card render progress**: design-token motion only; 120-480ms UI / spring physics 3D; reduced-motion = instant/crossfade; weak tier = fewer particles/no blur; screenshot or unit proof; never blocks input >500ms; pausable when tab hidden.
## 15. Hand-authored content targets (verify each; drop any that cannot be verified honestly)

### 15.1 Compounds (each needs structure/bonds, fa/en name, plain fact, everyday example, safety if relevant, source note)

- [ ] water H2O
- [ ] carbon dioxide CO2
- [ ] carbon monoxide CO
- [ ] methane CH4
- [ ] ethane C2H6
- [ ] propane C3H8
- [ ] butane C4H10
- [ ] ethanol C2H6O
- [ ] methanol CH4O
- [ ] glucose C6H12O6
- [ ] sucrose C12H22O11
- [ ] oxygen O2
- [ ] hydrogen H2
- [ ] nitrogen N2
- [ ] ozone O3
- [ ] ammonia NH3
- [ ] hydrochloric acid HCl
- [ ] sulfuric acid H2SO4
- [ ] nitric acid HNO3
- [ ] sodium hydroxide NaOH
- [ ] potassium hydroxide KOH
- [ ] sodium chloride NaCl
- [ ] potassium chloride KCl
- [ ] calcium carbonate CaCO3
- [ ] calcium oxide CaO
- [ ] calcium hydroxide Ca(OH)2
- [ ] iron oxide (rust) Fe2O3
- [ ] iron sulfide FeS
- [ ] copper sulfate CuSO4
- [ ] copper oxide CuO
- [ ] zinc oxide ZnO
- [ ] magnesium oxide MgO
- [ ] aluminium oxide Al2O3
- [ ] silicon dioxide SiO2
- [ ] hydrogen peroxide H2O2
- [ ] acetic acid CH3COOH
- [ ] citric acid C6H8O7
- [ ] sodium bicarbonate NaHCO3
- [ ] sodium carbonate Na2CO3
- [ ] ammonium chloride NH4Cl
- [ ] silver nitrate AgNO3
- [ ] barium sulfate BaSO4
- [ ] lead iodide PbI2
- [ ] chlorine Cl2
- [ ] bromine Br2
- [ ] iodine I2
- [ ] fluorine F2
- [ ] helium He (noble, no bonds)
- [ ] neon Ne (noble)
- [ ] argon Ar (noble)
- [ ] benzene C6H6
- [ ] ethylene C2H4
- [ ] acetylene C2H2
- [ ] formaldehyde CH2O
- [ ] acetone C3H6O
- [ ] urea CH4N2O
- [ ] caffeine C8H10N4O2 (structure note)
- [ ] aspirin C9H8O4 (structure note)
- [ ] vitamin C C6H8O6 (structure note)
- [ ] table salt crystal note
- [ ] diamond carbon allotrope note
- [ ] graphite carbon allotrope note
- [ ] fullerene C60 note
- [ ] sulfur S8 ring note
- [ ] phosphorus P4 note
- [ ] nitrous oxide N2O
- [ ] nitrogen dioxide NO2
- [ ] sulfur dioxide SO2
- [ ] sulfur trioxide SO3
- [ ] hydrogen sulfide H2S
- [ ] phosphoric acid H3PO4
- [ ] boric acid H3BO3
- [ ] sodium sulfate Na2SO4
- [ ] magnesium sulfate MgSO4
- [ ] calcium chloride CaCl2
- [ ] iron chloride FeCl3
- [ ] copper chloride CuCl2
- [ ] zinc chloride ZnCl2
- [ ] aluminium chloride AlCl3
- [ ] potassium nitrate KNO3
- [ ] ammonium nitrate NH4NO3 (safety note)
- [ ] hydrogen cyanide HCN (safety, educational only)
- [ ] carbonic acid H2CO3
- [ ] silane SiH4 (safety note)
- [ ] diborane note (advanced, optional)

### 15.2 Reactions (each needs balanced equation test, conditions, observable change, plain explanation fa/en, safety, source note)

- [ ] 2H2 + O2 -> 2H2O (combustion, safety)
- [ ] CH4 + 2O2 -> CO2 + 2H2O
- [ ] C + O2 -> CO2
- [ ] 2Mg + O2 -> 2MgO
- [ ] 4Fe + 3O2 -> 2Fe2O3 (rust, slow, conditions)
- [ ] CaCO3 -> CaO + CO2 (heat)
- [ ] CaO + H2O -> Ca(OH)2
- [ ] CO2 + Ca(OH)2 -> CaCO3 + H2O (limewater test)
- [ ] HCl + NaOH -> NaCl + H2O (neutralization)
- [ ] H2SO4 + 2NaOH -> Na2SO4 + 2H2O
- [ ] Zn + 2HCl -> ZnCl2 + H2
- [ ] Mg + 2HCl -> MgCl2 + H2
- [ ] Fe + CuSO4 -> FeSO4 + Cu (displacement)
- [ ] Cu + 2AgNO3 -> Cu(NO3)2 + 2Ag
- [ ] NaCl + AgNO3 -> AgCl + NaNO3 (precipitate)
- [ ] BaCl2 + Na2SO4 -> BaSO4 + 2NaCl
- [ ] Pb(NO3)2 + 2KI -> PbI2 + 2KNO3 (yellow precipitate)
- [ ] 2H2O2 -> 2H2O + O2 (catalyst)
- [ ] 2KClO3 -> 2KCl + 3O2 (heat/catalyst, safety)
- [ ] NH3 + HCl -> NH4Cl (white smoke)
- [ ] NaHCO3 + HCl -> NaCl + H2O + CO2 (fizz)
- [ ] CaCO3 + 2HCl -> CaCl2 + H2O + CO2
- [ ] 2Na + 2H2O -> 2NaOH + H2 (safety, visual only)
- [ ] K + H2O -> KOH + H2 (safety, visual only)
- [ ] C2H6O + 3O2 -> 2CO2 + 3H2O (ethanol combustion)
- [ ] C6H12O6 + 6O2 -> 6CO2 + 6H2O (respiration, simplified)
- [ ] 6CO2 + 6H2O -> C6H12O6 + 6O2 (photosynthesis, simplified, labeled)
- [ ] N2 + 3H2 -> 2NH3 (Haber, conditions)
- [ ] SO2 + H2O -> H2SO3 (acid rain note)
- [ ] CO2 + H2O -> H2CO3
- [ ] 2Al + 3CuCl2 -> 2AlCl3 + 3Cu
- [ ] Zn + CuSO4 -> ZnSO4 + Cu
- [ ] FeS + 2HCl -> FeCl2 + H2S (safety)
- [ ] CuO + H2SO4 -> CuSO4 + H2O
- [ ] MgO + 2HCl -> MgCl2 + H2O
- [ ] NH4Cl + NaOH -> NaCl + H2O + NH3
- [ ] (NH4)2CO3 -> 2NH3 + H2O + CO2 (heat)
- [ ] 2AgBr -> 2Ag + Br2 (light, photography note)
- [ ] H2 + Cl2 -> 2HCl (safety)
- [ ] S + O2 -> SO2 (safety)

### 15.3 Missions & quizzes

- [ ] Mission 1: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 2: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 3: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 4: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 5: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 6: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 7: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 8: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 9: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 10: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 11: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 12: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 13: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 14: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 15: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 16: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 17: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 18: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 19: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 20: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 21: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 22: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 23: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 24: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 25: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 26: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 27: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 28: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 29: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Mission 30: hand-authored goal, ghost target, 3-level hints, solvable-by-construction test, fa/en copy, difficulty tag; no generated filler.
- [ ] Quiz set 1: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 2: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 3: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 4: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 5: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 6: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 7: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 8: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 9: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 10: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 11: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 12: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 13: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 14: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 15: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 16: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 17: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 18: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 19: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
- [ ] Quiz set 20: questions derived from verified data only, explanation per answer fa/en, distractor rationale, no trick/ambiguous items.
## 16. Test matrix (CI; heavy on GitHub Actions)

- [ ] valence matrix all element groups: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] bond order limits: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] charge balance: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] formula from structure: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] compound match exact/isomer-unknown: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] reaction lookup known/unknown/conditions: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] reaction balancing all entries: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] element data completeness 118: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] fa/en key parity: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] RTL snapshot home+builder: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] keyboard journey builder: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] screen-reader narration strings: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] reduced-motion variants: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] weak-tier particle caps: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] draw-call budget per mode: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] frame p95 weak profile: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] bundle budget: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] lazy chunk loading per mode: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] gallery CRUD + undo: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] v5 save migration: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] corrupt save recovery: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] import JSON fuzz: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] export/share card: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] mission solvability all: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] quiz correctness vs data: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] daily seed determinism: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] command palette search fa/en: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] undo/redo deep stack: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] drag state machine cancel paths: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] camera clamps + keyboard orbit: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] WebGL context loss recovery: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] 2D fallback chemistry parity: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] mode switch resource disposal: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] 5-min soak heap: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] resize/orientation storm: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] rapid click/drag stress: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] 500-atom cap message: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] storage full handling: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] offline behavior: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] theme contrast AA: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] color-blind simulation screenshots: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] 200% zoom layout: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] touch target sizes: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] installer smoke per OS (CI): automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] version/changelog consistency: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] creator corner presence: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] count assertions UI vs data: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] screenshot determinism seed: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.
- [ ] visual diff gates fa/en light/dark weak/high: automated where possible; manual checklist only where automation impossible, with honest note in PROGRESS.

## 17. Screenshot matrix

- [ ] home / fa / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / fa / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] home / en / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / fa / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] builder / en / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / fa / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] reactions / en / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / fa / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] periodic / en / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / fa / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] missions / en / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / fa / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] quiz / en / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / fa / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] gallery / en / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / fa / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] sandbox / en / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / fa / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] temperature-pressure / en / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / fa / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / light / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / light / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / light / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / light / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / light / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / light / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / dark / weak / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / dark / weak / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / dark / weak / 390x844: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / dark / high / 1280x800: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / dark / high / 800x600: deterministic seed, artifact uploaded, diff reviewed.
- [ ] settings / en / dark / high / 390x844: deterministic seed, artifact uploaded, diff reviewed.
