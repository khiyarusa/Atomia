# Atomia v4 — Freedom & open sandbox (Stage 43)

## Sandbox without limits that matter

- Particle cap raised **220 → 360** with graceful pair-check degradation at 120 (stride 2) and 280
  (stride 4); pair checks stay bounded on weak hardware.
- **Containers:** beaker, flask, test tube, petri dish — real inner glass walls (`sandboxBounds`)
  used by physics collisions and drawn on the canvas.
- **Mixtures:** 12 addable elements (H, C, N, O, Cl, Na, S, Mg, Fe, Cu, He, Ar); pour 5 atoms at a
  time; composition counters drive live formula/mass/pH/instrument readouts.

## Full tool belt (all working, all undoable)

| Tool | Effect in the toy lab |
| --- | --- |
| Heat / Cool | Raises or lowers thermal energy slider by 15% |
| Stir | Tangential swirl forces around the container centre |
| Shake | Deterministic random impulses |
| Pressure +/− | Squeezes / relaxes the container walls (0.5–2.5 atm) |
| Light / UV | Bursts kinetic energy into particles |
| Electricity | Toy electrolysis: pushes atoms apart and releases up to 2 Na/Cl bonds |
| Catalyst | Lowers the bonding heat threshold and widens bond distance while active |
| Filter out | Removes all particles of the selected element and their bonds |
| Evaporate | Removes the 10% fastest particles (and their bonds) |
| Crystallize | Calms particles so a cold lattice can settle |

Instruments: toy thermometer (motion mood), toy pH probe (clearly labelled qualitative estimate),
balance (sum of real atomic masses in grams), timer, magnifier toggle.

## Timeline, snapshots, slots, files

- **Unlimited undo/redo** in the sandbox timeline (snapshot stack, no cap) and Builder undo/redo
  history cap removed (previously 40).
- **Save slots:** named snapshots persisted in localStorage (up to 60), with Load, Branch (current
  state stays in undo history), Duplicate, Rename, Delete **with undo**.
- **Autosave + crash recovery:** sandbox autosaves every 1.5 s and restores on reload with a toast;
  Builder autosaves every change (and clears on intentional clear) and restores with a toast on
  reload. Corrupt saves are sanitized and ignored safely.
- **Experiment files:** export/import validated JSON (`kind: "experiment"`, version 1) with strict
  schema checks (known atoms, id/bond validity, cap, clamped heat/gravity/pressure/container);
  malformed files show a human fa/en error toast and never crash.
- **Image snapshot:** downloads the live canvas as PNG.
- **Summary card:** copies name, formula, atom/bond counts, mass and recognition/unknown note.
- **Gallery:** capacity raised to 500 with a clear toast when an import trims; Delete now has
  session Undo and restores at the original position.
- **Editor autosave:** Builder restores unsaved work after reload; molecule library capacity 500.

## Free-build recognition

`analyzeSandboxSnapshot()` turns any box into a graph and reports formula, atom/bond counts,
molar mass, valence rule check and curated compound recognition (structure or formula match). When
nothing matches it says **“Unknown mixture — no invented name”** and explains why (no bonds yet or
not in the curated list). It never invents names or properties.

## Tests

- `sandbox-tools.test.ts`: containers/pressure bounds, tool motion, filter/evaporate, electrolysis
  cap, pour cap, snapshot sanitization round-trip.
- `experimentAnalysis.test.ts`: water recognition, honest unknown output, toy pH, file round-trip,
  malformed/unknown-atom rejection, 120-case payload fuzz.
- `builderAutosave.test.ts`, gallery undo UI test in `ui-v4.test.tsx`.
