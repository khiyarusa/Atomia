# Atom & molecule detail (stages 72)

## Atom study (plan §3.2)
- `MoleculeScene`/renderer supports atom-study data on `AtomVisual`: `atomicNumber` (protons = Z), `neutrons` (common-isotope count from element data: round(standard mass) − Z, labelled "most common isotope"), `electronShells` (occupancy list from `packages/data` element table).
- Renderer draws a clustered nucleus (instanced proton spheres `#ef4444` + neutron spheres `#60a5fa`, deterministic golden-angle packing inside the atom, slow rotation when motion is on) inside a translucent electron cloud, plus one tilted shell ring per shell; valence shell rings/dots are highlighted (`#fde047`/`#fef08a`), inner shells cyan. Electron dots animate around rings (still under reduced-motion).
- Periodic spotlight and element detail now open the cutaway atom study for the selected element (with symbol label, shells, nucleus), and the detail panel adds the nucleus note + a plain-language cutaway hint in fa + en. Quiz/quest single-element previews use the same study data.

## Bonds, orders, geometry (plan §3.3)
- Bond orders remain parallel cylinder strands (single/double/triple) with end caps hidden inside atoms. Aromatic bonds are tinted violet `#a78bfa` with tighter strand spacing; dative bonds (data flag `dative`) are amber `#fbbf24` single strands. Geometry lengths scale by order (1.55 / 1.3 / 1.15).
- VSEPR layout (`packages/render/src/layout.ts`): water bent 104.5°, methane tetrahedral 109.47°, CO₂ linear 180°, ammonia ~107°; unit tests assert angles within tolerance. Ring molecules use curated SMILES graphs; layout remains VSEPR-inspired (honest limit: idealised, not lab geometry).
- Representations: ball-and-stick (default), space-filling, stick toggle in Builder Advanced; switching keeps camera and selection (`setRepresentation` rebuilds meshes only).

## Labels (plan §4.5)
- Symbol/charge labels include ion notation (`Na⁺`, `Cl⁻` via existing `labelText`); labels are rendered as a Points atlas and now pass through a screen-space layout solver (`label-layout.ts`) that projects anchors, estimates width/height and nudges overlaps deterministically inside bounds. Tests assert 12 stacked labels resolve to zero collisions and stay in bounds.
- Charged atoms keep halo + `+`/`−` label (colour is not the only signal). Lone pairs remain toggleable; existing Builder controls.
- Vibration/wobble exaggeration is disclosed in the Help dialog (`helpMotion`: "exaggerated for visibility, not to scale") in fa + en.

## Honest gaps
- fa-shaped 3D sprite words not added; scene labels are chemical symbols/charges (language-neutral), explanatory words remain HTML fa/en. Dative bond arrow glyph not drawn yet (distinct colour only). Benzene ring aromatic inner dashed circle is approximated by tighter violet double strands, not a dashed inner ring. Dipole arrows/partial-charge δ labels not implemented yet (planned toggle; recorded as gap for stage 78 bug sweep or follow-up).
