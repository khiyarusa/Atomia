# Atomia v7 — draw-call budget check (stage 71)

Source: docs/reports/v7-audit/renderer-spike.json (Balanced/medium SwiftShader, 1280x800).
Budgets from plan §11: ≤120 High / ≤60 Low hero scenes.

| Scene | Draw calls | Triangles | Budget result |
| --- | ---: | ---: | --- |
| home | 30 | 9330 | ≤120 PASS |
| builder | 33 | 10986 | ≤120 PASS |
| periodic | 29 | 6438 | ≤120 PASS |
| reactions | 59 | 23366 | ≤120 PASS |
| states | 30 | 62544 | ≤120 PASS |
| sandbox | 30 | 35344 | ≤120 PASS |
| gallery | 31 | 7698 | ≤120 PASS |
| quests | 28 | 6978 | ≤120 PASS |
| quiz | 28 | 7002 | ≤120 PASS |

Result: PASS — all measured hero scenes within the ≤120 High budget (and within ≤60 except none observed).
