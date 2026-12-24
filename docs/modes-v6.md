# Atomia v6 — Mode depth & unified progression (Stage 66)

| Mode | What was added in v6 stage 66 | Honesty note |
| --- | --- | --- |
| Home | Daily molecule card (date-seeded, offline), cross-mode quest progress ring + step checklist, first-run and journey remain | Daily pick comes only from structured curated compounds; progress counts come from real saved stats |
| Periodic Table | Quick filter chips (metals/nonmetals/gases), decluttered "More filters & trends" disclosure, tile wave animation, slide-in detail, Add to builder, Quiz me | Missing values still show "Not listed"; filters never fake element data |
| Missions | Chain path map nodes, 3-level hint ladder, animated star rating, solvability/unlock test | 19 hand-authored missions; no generated filler; cycles forbidden by test |
| Quiz | 6 generators (molecule, element, balance, flashcard, reaction product, state at 298 K), focus selector, optional timer, animated feedback, session summary + review links | State questions use curated standardState + melting/boiling; reaction questions use curated balanced equations |
| Gallery | Hover/focus lift on living cards, duplicate copy, existing rename/delete+undo/collections/compare/schema v3 | Duplicate is clearly marked "(copy)"; no silent overwrite |
| Sandbox | (from stage 64) trails toggle + honest particle counter; tools/slots unchanged | Counter shows `particles / 360`; toy instruments labelled |
| States | (from stage 64) live gauges, phase-change status, logical RTL ticks | Gauges use ideal gas + curated phase points only |
| Builder | Quick templates, Tidy layout, Measure overlay (bond lengths/angles approximate) | Measure is labelled approximate from idealized layout, not lab geometry |

## Unified progression

- XP/levels, daily streak, 9 achievements, cosmetic skins (unlock by level), daily suggestion (existing) plus
  new cross-mode quests (water loop, phase & particle sampler, deep lab diver) computed from real stats.
- All persistence remains local-only under `atomia.*` keys; no accounts, no network calls, no telemetry.
