# Stage 72 — Atom & molecule detail — the chemistry itself, in detail

Skills/tools: stage-runner, architecture-guardian, test-engineer, i18n-rtl-checker (stage-runner always; plan §13).
Read first: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md`, this file.

Context: Plan §3.2-3.3, §10. Detailed atoms (nucleus, shells, electrons), bonds as geometry with visible orders, chemically correct geometry, legible labels, charges.

## Tasks

- [ ] Atom study view: nucleus cluster (protons=Z, neutrons=common isotope labelled), shell rings/orbital clouds, moving electrons, valence shell emphasised; occupancy correct for taught elements; data-driven from element table.
- [ ] Element materials applied everywhere atoms appear (builder, gallery, reactions...), ion badge/glow+label (Na+, Cl- style), excited-state emissive where lessons use it.
- [ ] Bonds as geometry: cylinders with material, correct lengths; double/triple parallel strands; aromatic ring rendering; dative bond distinct where taught; bond formation/breaking animation with easing, skippable.
- [ ] Geometry correctness: VSEPR angles from data (H2O ~104.5, CH4 tetrahedral, CO2 linear, NH3 pyramidal, benzene planar); lone pairs, partial charges, dipole arrows toggleable with sane defaults per mode.
- [ ] Representations: ball-and-stick / space-filling / stick where modes offer them; switch keeps camera+selection; each meets census.
- [ ] Labels: symbol + name/formula, camera-facing, collision-avoided at default camera, min size at capture resolution, fa shaping correct, LTR-isolated formulas in RTL; label layout contract (plan §10.1) tested.
- [ ] Vibration: subtle stretch/bend idle motion, labelled exaggerated in help copy (honesty, plan §9).
- [ ] Property tests: random valid molecules -> valence legal, angles within tolerance, formula round-trip; census counts match instanced buffers.
- [ ] Captures: atom study (e.g. oxygen, sodium ion), H2O/CO2/CH4/benzene/NaCl scenes fa/en light/dark High+Low; §5.2 metrics + §5.4 checklist in PROGRESS.

## Acceptance

- [ ] A beginner can name element, bond order, and shape from the picture alone (checklist); geometry numbers in PROGRESS.
- [ ] Labels legible at 100% in captures, fa and en; no overlaps at default camera.
- [ ] CI green; PROGRESS evidence.

## Evidence for PROGRESS

- Pushed commit SHA on `main` + green CI run links (real test counts).
- Screenshot paths + manifest metrics + census numbers for scenes touched.
- Measured numbers this stage promises (budgets/census/counts), honestly labelled if unmeasured.
- §5.4 visual checklist sign-off for captures this stage produces.

Truth rule (plan §14): done only with pushed commit + green CI +
PROGRESS evidence. Fix red CI first. Stuck >30min: note it, move on,
return later. Never force-push, never touch kumo-moz or server
auto-pause settings, never disturb other agents.
