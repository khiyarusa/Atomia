# Stage 51 — True 3D core — glossy spheres, real lighting, depth everywhere

Part of Atomia v5 fix update. Read `docs/100-v5-fix-plan.md` and
`docs/101-auto-continue-v5.md` first. Ground rules there are binding.

## Work

- One shared Three.js scene component used by EVERY molecule view; no screen may draw its own flat molecule. Remove/quarantine any 2D molecule drawing from the user path (print/a11y text alternative only, clearly labeled).
- Atoms: instanced spheres, MeshPhysicalMaterial (clearcoat, roughness per element class), element-true CPK-style colors, radius from real atomic radii (scaled, documented). Bonds: instanced cylinders; double/triple = parallel cylinders, visibly distinct.
- Lighting: environment map (generated, no external HDR download), key light + rim light, soft shadows (tier-gated), ACES tone mapping, sRGB output. Specular highlight must be visible in screenshots.
- Camera: perspective, orbit/zoom/pan with inertia, focus-on-molecule, reset view, gentle idle auto-rotate (stops on input, off in reduced-motion). Touch + mouse + keyboard.
- WebGL unavailable/context-lost: honest fa/en message + retry button + text description of the molecule; NEVER silently fall back to flat paper pretending to be the lab.
- Gate: CI screenshots (builder + gallery + home hero) pass anti-paper pixel test (plan section 4); draw calls within budget; CI green.

## Done means

Pushed commit on `main` + CI green on that commit + PROGRESS.md entry
with commit hash, CI run evidence, and screenshot evidence if visual.
Your own claim never counts.
