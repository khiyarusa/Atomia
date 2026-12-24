# Stage 74 — Mode hero scenes — every room rich by default

Skills/tools: stage-runner, cute-ux-guardian, accessibility-checker, i18n-rtl-checker (stage-runner always; plan §13).
Read first: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md`, this file.

Context: Plan §3.1, §6. Apply stages 71-73 to every mode's default state; richness is not unlocked by clicking. Empty/loading/error states keep the lab.

## Tasks

- [ ] Home hero: bench scene per plan §6 (molecules + bubbling flask + backdrop), max-3 doors, first-run path.
- [ ] Builder default: large molecule, ghost/snap hints, bond previews, element chips; empty builder still shows lab + inviting prompt + example molecule ghost.
- [ ] Periodic: tile wall with mini previews; detail opens atom study (stage 72); search/filter behind quiet door.
- [ ] Reactions default: reactants in glassware ready to run; States default: three vessels/morph + temperature; Sandbox default: stocked bench, toys labelled; Gallery: museum pieces with labels + turntable; Quests/Quiz: question illustrated by real scene.
- [ ] Scene manifests committed per hero scene (census minimums, camera preset, tier defaults, waivers with reasons if any); live census test hook reports actuals (plan §5.3).
- [ ] Loading skeletons shaped like the scene; error states keep scene + plain-words explanation fa/en.
- [ ] Captures: full matrix plan §5.1 (modes x fa/en x light/dark High; builder all tiers); metrics + census table in PROGRESS; §5.4 checklist per capture.
- [ ] Census diff vs stage 70 audit: every row that failed now passes, or waiver recorded with reason.

## Acceptance

- [ ] Every hero scene meets §3.1 census at High and Low tiers; manifests + live census agree.
- [ ] Contact sheet linked in PROGRESS; no scene Amin would call a mockup (checklist signed).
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
