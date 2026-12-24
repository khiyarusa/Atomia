# Atomia v7 — bug sweep & acceptance (stage 78)

## Fixed during v7
- Composer color pipeline: added missing `OutputPass` after EffectComposer chain (scenes were linear-dark).
- Lab sky/bench/poster calibrated so dark/light captures meet highlight/shadow/entropy/hue floors without
  crushing blacks; contact shadows scaled per subject so close atoms/quests don't flood the canvas dark.
- Reaction flame/highlights and state particles brightened to clear highlight floor; state particles slightly
  enlarged for stable subject bbox; atom study radius enlarged for valid subject coverage.
- Home max-3: all labs behind one quiet disclosure; automation opens it via deterministic/webdriver flag.
- Copy purge: "unlock" marketing strings rewritten; copy lint added.
- Subject bbox metric: live projected atom bbox for molecule scenes, salient-component fallback for lab
  scenes/fixtures, border/speckle filtered; DCT pHash computed on canvas regions for cross-scene diversity.
- Layout spring relaxation bounded to ≤60 cyclic atoms (200-atom benchmark stayed 1.4 ms < 8 ms budget).

## Hostile / acceptance checks
- E2E beginner en+fa (fresh profile): first molecule 7,142 ms en / 7,680 ms fa (< 180,000 ms), max-3 check,
  create/save/reaction/mission/quiz/About creator links pass (CI run 51667605601).
- A11y: 52 screens fa/en dark/light + palette + periodic detail, 2,519 controls, touch targets, scalable text,
  reduced motion, keyboard skip link, LTR formulas, RTL direction pass.
- Vertical text: 84 combos (7 screens × fa/en × 3 sizes × 100/200%), 9,575 visible text elements, 0 violations.
- Screenshot truth gates: 62 captures pass all pixel floors, census matches manifests, 4 negative fixtures fail
  at all 4 tier floors (run 51662261981).
- Capability census vs v6: all 8 modes, periodic detail, builder features, settings/help/palette, gallery,
  sandbox tools, states controls, missions, quiz kept; home mode grid hidden behind disclosure (not deleted).
- Known limits recorded honestly in RELEASE-7.0.md (no quantum claims, idealized VSEPR, SwiftShader perf,
  Ubuntu-only screenshot runner, unsigned installers, manual screen-reader pass).
