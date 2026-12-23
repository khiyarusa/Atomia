# Beginner usability scenarios

Scripted zero-knowledge acceptance paths (also encoded in apps/studio/src/scenarios.test.ts):

1. Open app — Home shows three big doors (Build / React / Explore), optional Continue and the 2-minute tour banner.
2. Build H2O — Tap Build, empty state says Start with Oxygen; add two Hydrogens; drag between O and each H or use keyboard Connect two atoms selects; valence panel turns green.
3. See the name card — Water card appears with Structure matched, fa/en name, formula, molar mass and a fun fact.
4. Run one reaction — Reactions Lab or Try these H2 + O2 shows animated flasks, 2H2 + O2 -> 2H2O, observations, explanation and safety.
5. Complete first quest — Quests -> Build -> Build Water (unlocked) -> tick 3 steps -> Finish mission awards stars and unlocks next build mission.
6. Learn one thing — Quiz flashcard reveal / adaptive quiz helper text and feedback.

## Confusion points fixed
- Home kept to 3 big doors; extra modes one More tap away.
- Empty builder teaches first action with one primary button.
- Unknown molecules never get invented names/properties; card explains not in database yet.
- Unmatched flask pairs explain only curated reactions are shown, with suggestions.
- Drag-to-bond has keyboard/select fallback.
- First-run users get a 2-minute water tour with live step detection.
- Every visible control and message has English and Persian (RTL) text.
