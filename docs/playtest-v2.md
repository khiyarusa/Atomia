# Playtest notes — Mission Chain 1 “The Water Lab” (Stage 25)

Tester profile: zero chemistry background, first visit, English and Persian run-throughs.
Method: scripted walkthrough (`apps/studio/src/scenarios.test.ts`) plus manual UI pass in the
built web app (keyboard-only fallback included).

## Chain 1 walkthrough (unaided)

1. Home → **Build a molecule** door (single clear choice).
2. Mission 1 story explains the raindrop; step 1 has a one-tap **Start with Oxygen** button.
3. Palette **H** tapped twice → 3 atoms shown, bond counter 0.
4. Drag O→H and O→H (or Advanced keyboard fallback *Connect two atoms*): valence panel turns
   green, Water card appears with fa/en name, formula, molar mass, fun fact and source note.
5. Learning check asks water's formula; wrong answers show a gentle hint and can be retried by
   re-opening the mission. Steps + check complete → **Finish mission** awards 1 ⭐.
6. Mission 2 (Methane) unlocks automatically; mission chain badge shows 1/4.

## Observations & fixes made during playtest

- v1 missions were a generated list of 138 near-duplicates with no verification. Replaced by
  17 hand-designed missions in 6 story chains; every mission has story, 2–3 steps, reward and
  a learning check that must be answered correctly before completion.
- Mission switching now resets the learning-check selection (found stale selection bug).
- `Finish mission` stays disabled until all steps are ticked **and** the check is correct.
- Persian RTL: all instructions, hints, stories, rewards and learning checks were reviewed for
  Vazirmatn/RTL readability; formulas stay LTR via isolation.
- Keyboard path works end to end: Tab to palette, Enter to add, selects to bond, Space to tick
  steps, Enter to answer check.

## Remaining friction (honest)

- The first build mission still relies on ticked checkboxes for step completion; the app
  explains what to do but does not auto-detect the built graph from the Quests screen.
  Acceptable for 2.0; auto-verification is a future improvement.
- Chain unlocking is linear within a category by design so beginners never face a locked tab.
