# Atomia v7 rendering foundation (stage 71)

Implements plan §4.1–4.6: material library, procedural surface detail, theme lighting rig, environment prop density, tier-gated post-processing, adaptive tiers with dwell/one-step/manual override, shared geometry cache, deterministic camera presets.

## Material library (`packages/render/src/materials-v7.ts`)

One library drives atom/bond/glass/bench/particle materials. Atom colour is CPK-inspired (`V7_ELEMENT_COLORS`, same hex values the app uses); class tuning:

| Material class | Roughness | Metalness | Clearcoat | Clearcoat roughness | Env intensity | Emissive |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| metal (alkali/alkaline-earth/post-transition) | 0.20 | 0.62 | 0.90 | 0.08 | 2.1 | 0.52 |
| transition-metal | 0.22 | 0.70 | 0.95 | 0.07 | 2.2 | 0.50 |
| metalloid | 0.28 | 0.38 | 1.00 | 0.05 | 2.0 | 0.55 |
| nonmetal | 0.24 | 0.04 | 1.00 | 0.03 | 2.4 | 0.65 |
| halogen | 0.30 | 0.08 | 0.90 | 0.06 | 2.0 | 0.58 |
| noble-gas | 0.38 | 0.00 | 0.75 | 0.12 | 1.8 | 0.62 |
| lanthanide | 0.24 | 0.55 | 0.90 | 0.08 | 2.0 | 0.52 |
| actinide | 0.26 | 0.50 | 0.88 | 0.09 | 2.0 | 0.54 |
| unknown fallback | 0.26 | 0.20 | 1.00 | 0.04 | 2.2 | 0.58 |

Colour table (CPK-inspired, deviations documented): H `#ffffff`, He `#d9ffff`, Li `#cc80ff`, Be `#c2ff00`, B `#ffb5b5`, C `#909090`, N `#3050f8`, O `#ff0d0d`, F `#90e050`, Ne `#b3e3f5`, Na `#ab5cf2`, Mg `#8aff00`, Al `#bfa6a6`, Si `#f0c8a0`, P `#ff8000`, S `#ffff30`, Cl `#1ff01f`, Ar `#80d1e3`, K `#8f40d4`, Ca `#3dff00`, Ti `#bfc2c7`, Cr `#8a99c7`, Mn `#9c7ac7`, Fe `#e06633`, Co `#f090a0`, Ni `#50d050`, Cu `#c88033`, Zn `#7d80b0`, Br `#a62929`, Ag `#c0c0c0`, I `#940094`, Xe `#429eb0`, Ba `#00c900`, W `#2194d6`, Pt `#d0d0e0`, Au `#ffd123`, Hg `#b8b8d0`, Pb `#575961`, U `#008fff`.

Deviations from strict CPK: H is white on dark theme for specular readability; C is mid-grey `#909090` so graphite atoms separate from white H; elements not in the table use the category colour from `packages/data` (`categoryColors`); noble gases are softer/less metallic than metals so gas atoms read as glassy. Atom emissive is a subtle 0.45–0.65 boost (not a true light) so molecules stay legible in dark hero captures; this is labelled artistic, not excited-state physics. Excited-state emissive is reserved for stage 72 lessons.

Bonds: `createBondMaterial` (light steel `#cbd5e1`, roughness 0.28, metalness 0.20, env 1.05). Glass: `createGlassMaterial` (transparent 0.24 night / 0.30 day, roughness 0.06, env 1.30). Bench: `createBenchMaterial` (night `#101d3a`, day `#21376f`, roughness 0.30, metalness 0.38). Particle sprite: pooled `Points` shader with generated radial glow texture (`lab-renderer.ts`). Kind: `sandbox`, states, reactions and molecule renderers now use `createAtomMaterial` (clearcoat + procedural bump/roughness map).

## Procedural surface detail + rim

- `makeProceduralNoiseTexture(128)` — deterministic multi-octave value noise + grain, generated on a canvas (no external asset), applied as `bumpMap` (scale 0.035) + `roughnessMap` on the shared atom PBR material. Fallback: when `document` is unavailable or the texture cannot be created, the material works without maps (no crash, still glossy).
- Fresnel/rim: existing back-side additive rim shell (`rimMaterial`, opacity 0.16) expanded to all tiers (`rim: true` on Low too) + key/rim/fill lights so silhouettes separate from the backdrop. A custom fresnel shader is not used yet to avoid an unproven weak-tier cost; recorded honestly as a remaining refinement for stage 73/77 profiling.

## Lighting and theme rig (`scene-env.ts`)

- Night: exposure 1.32, hemisphere `#dbeafe/#1a1440` 1.0, key directional 3.3 with PCFSoftShadowMap (1024/2048 by tier), cyan rim PointLight 26, pink fill PointLight 12, PMREM environment from generated equirect canvas.
- Day: exposure 0.76 (was 0.84; lowered to reduce blown-highlight share in light-theme captures), hemisphere 1.25, backdrop gradient lighter, glass opacity 0.30. Layer/lighting rig unchanged across tiers except shadow map size/type: Low uses no real-time shadows (contact disc + ambient occlusion-like rim remain), Medium hard 1024, High/Ultra soft 2048.
- Tone mapping ACES Filmic + sRGB output in both renderers.

## Environment set and prop density

`createLabEnvironment` builds bench plane with subtle reflection (`roughness 0.30`, `metalness 0.38`), gradient/backdrop with depth blobs + horizon glow, 5 glassware props (beaker/flask/tube-like cylinders with liquid) and 3 far silhouettes, ground contact shadow disc for molecules. `setPropDensity`:
- Ultra/High (`1`): all glassware + silhouettes visible.
- Medium (`0.6`): nearby glassware subset (alternating props), silhouettes hidden.
- Low (`0`): bench + backdrop only; environment still present (never void). Props are set dressing and never interactive controls.

## Post-processing (`post-v7.ts`, tier-gated)

| Tier | Bloom | DOF | Vignette | AA |
| --- | --- | --- | --- | --- |
| Ultra | yes (threshold 0.86, strength 0.36 night / 0.20 day) | yes (`BokehPass` focus 8.0, aperture 0.00012) | yes (0.26 night / 0.14 day) | MSAA renderer antialias |
| High | yes | no | yes | MSAA |
| Medium | no | no | yes | MSAA |
| Low | no | no | no (richness from materials/light/geometry/rim/contact shadow) | MSAA |

Molecule renderer replaces the old single-purpose bloom composer with `createPostPipeline` (also set on theme change/resize/dispose).

## Adaptive tiers (v7 contract, `quality.ts`)

Table: pixel-ratio caps 1.0 / 1.5 / 2.0 / 2.0; sphere detail 12 / 18 / 28 / 40; shadow map 512/1024/2048/2048; shadow type off/hard/soft/soft; particle fraction 0.15/0.4/0.7/1.0 (pooled cap still 500/2000/6000); prop density 0/0.6/1/1; label mode plain/plain/rich/rich; post flags above. Every tier keeps rim, contact shadow, lone pairs, ≥1 particle system (ambient Points + pooled effects), PBR atom material with env reflections, labels (symbol points). Auto sampler (`AdaptiveQuality`) now: rolling window average + p95 guard, at most one tier step per decision (`stepTier`), 10 s minimum dwell (`dwellMs: 10_000` in renderers), manual override wins (`isManual`/`clearManualOverride`). Settings tier label already plain-language (`Lite/Balanced/High/Ultra`) and persisted via `atomia.quality`.

## Instancing, caching, disposal, cameras

- Existing instanced atoms/bonds/orbitals/electrons/particles; new shared `geometry-cache.ts` (sphere/bond cylinder/caps/torus/electron/lone-pair) keyed by detail so rebuilds reuse geometry; test confirms 50 repeats do not grow cache.
- Renderers dispose materials, textures, post pipeline, env and force context loss; cached geometries are intentionally process-shared and cleared via `disposeGeometryCache()` in tests/tooling (avoids disposing geometry still used by another mounted scene).
- Deterministic camera presets (`camera-presets.ts`) per hero scene (position, target, fov 40–42, min/max distance, seed) used by molecule renderer (builder/home framing) and lab stage core; data only so screenshots/tests stay comparable.
- Draw-call budgets: `scene-budget.ts` estimates ≤14 calls per tier for fixed molecule scenes; measured v6 spike max 59 (reactions Balanced) — within plan §11 (`≤120 High / ≤60 Low`). New CI script `scripts/v7-drawcall-budget.mjs` checks committed spike + budget tests.

## Tests added/updated (stage 71)

`quality.test.ts` (tier matrix completeness, one-step, 10 s dwell, manual override), `v7-foundation.test.ts` (material classes/PBR, camera presets finite/bounded, geometry cache reuse, post tier matrix), existing `budget.test.ts` still green.
