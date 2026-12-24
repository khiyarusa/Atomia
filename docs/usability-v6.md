# Atomia v6 — Beginner usability script & self-test

Honest note: this is a self-test executed by the building agent through the automated Playwright beginner
run plus component tests and source inspection. No external human tester was available on moz1; results
below are marked **self-test** and the Playwright run is the objective gate in CI (`scripts/e2e-beginner.mjs`,
both `en` and `fa`).

## Five zero-knowledge tasks

| # | Task | Steps a beginner takes | Pass criterion | Result |
| --- | --- | --- | --- | --- |
| 1 | Build water unaided (< 3 min) | Home → big **Build a molecule** → palette/tray → O + 2 H → bond → see Water card | Water recognized by structure; path takes ≤ 8 taps and < 3 min | **PASS (automated E2E en/fa + self-test)**; tour also guides O → 2H → bonds in 3 steps with success banner |
| 2 | Run a lively reaction | Home → 8-card grid → Reactions Lab → Mix! | Balanced equation + 3D glass effect appears; unknown pair says honestly "no curated reaction" | **PASS (automated E2E + unit tests)** |
| 3 | Explore an element | Home → Explore elements (secondary) or Periodic card → tap a tile | 3D element spotlight + detail with real data, missing values show "Not listed" | **PASS (a11y + screenshots + unit tests)** |
| 4 | Finish a mission | Home → Play missions (secondary) → tick steps → answer learning check → Finish | Mission completes, stars animate, next mission offered | **PASS (automated E2E en/fa)** |
| 5 | Save + find a creation | Builder → Save to gallery → toast → Gallery card | Saved molecule appears with 3D thumbnail; can open/share/rename/delete+undo | **PASS (automated E2E save + gallery unit tests)** |

## Home simplification test (stage 62)

- Above the fold: one dominant button **Build a molecule**, two quieter paths **Play missions** and
  **Explore elements**, a small Continue chip only when returning, two quiet text links (search, tour),
  and the living 3D water hero. No favorites wall, no recents strip, no progress cards competing.
- Below the fold: calm 8-card grid with one-line descriptions, time/difficulty hints, and CSS-only living
  mini-visuals (one tap to every mode), then the first-5-minutes checklist and a collapsed "Your journey"
  disclosure (level, streak, daily idea, achievements, cosmetic skins).
- Settings is one sheet grouped as Appearance / Motion & quality / Language / Accessibility / Data & help;
  `?` or the help button lists keyboard shortcuts; Ctrl/Cmd+K search is fuzzy and keyboard-first.
- Beginner can name all 8 modes from the cards: each has an icon-like mini scene, a plain title and one
  sentence ("Mix two substances and watch bubbles, glow or nothing.").

## Exact automated steps run by CI (honest)

`node scripts/e2e-beginner.mjs` in en + fa: language switch → open Builder from `.door[data-mode="builder"]` →
Start with Oxygen → add 2 H → connect via selects → assert Water card → Save to gallery → open Reactions via
mode card → Mix → assert `2H2 + O2 → 2H2O` → open Missions via mode card → tick steps → answer check → finish →
open Quiz → reveal flashcard → rate → assert zero page errors. Result recorded in PROGRESS per stage.

## Known friction (tracked for stages 63–68)

- Builder side panel still shows several always-visible cards until stage 63/66 disclosure pass.
- Periodic table filters are still visible on the main screen until its stage 66 pass.
- No external tester yet; manual VoiceOver/NVDA checklist documented in stage 68.
