# Atomia v4 — Living lab effects inventory (Stage 42)

Every effect has a cost, a quality-tier rule and a kill switch. `prefers-reduced-motion` disables
all continuous motion and CSS animation globally.

| Effect | Where | Cost | Tier scaling | Kill switch / reduced motion |
| --- | --- | --- | --- | --- |
| Atom breathing / wobble | Builder WebGL (`life.ts` + renderer loop) | O(atoms) matrix writes per frame; ≤ 1 update per atom | Low tier: off (static); Balanced/High/Ultra: on, amplitude/speed from Motion energy slider (0–100%) | “Living atoms” toggle in Builder Advanced (persisted); reduced motion → off |
| Snap-in pop + formation glow | Builder WebGL | One `popEnvelope` value per frame; materials emissive pulse | All tiers (zero extra draw calls) | “Living atoms” off / reduced motion skips animation |
| Break-apart particles | Builder WebGL | ≤ 30 additive points, ≤ 0.62 s life, one extra draw call while active | Particle count grows slightly with temperature; capped at 30 | Reduced motion → no burst; disposed after life |
| Selection ring pulse | Builder WebGL | 1 mesh, radius scale per frame | All tiers | Reduced motion → static ring |
| Invalid bond shake + hint | Builder side panel | One CSS transform animation (480 ms) + toast | All tiers | Reduced motion → animation disabled |
| Reaction glow | Reactions stage | One CSS radial-gradient overlay, opacity from data | Opacity scales with heat/rate | Reduced motion → global animation kill |
| Colour-change wave | Reactions stage | One CSS gradient sweep | Speed = `1.8 / rate` s | Reduced motion → off |
| Fizz bubbles | Reactions stage | 6–22 spans per flask, count from effect metadata + rate | Count/speed from `reactionVisuals` | Reduced motion → off |
| Precipitate settling | Reactions stage | 8–14 spans | Count/speed from rate | Reduced motion → off |
| Flame + heat shimmer | Reactions stage | CSS gradients, animated by rate | Duration/opacity from rate | Reduced motion → off |
| Smoke + steam | Reactions stage | ≤ 8 blurred spans, only for smoke/steam metadata | Speed from rate | Reduced motion → off |
| Day/night lab ambience | Stage panels | Static CSS gradients (no animation) | All tiers | Theme toggle in topbar (persisted) |
| Lab sound design | All modes (WebAudio oscillator tones) | Short oscillator nodes per user action | No background loop; no autoplay | Topbar mute button (one tap, persisted) |
| Camera idle slow-rotate + inertia | Builder WebGL | OrbitControls damping; auto-rotate | Off under reduced motion; stops on first pointer/wheel input; “Reset view” re-enables | Reduced motion / reset view |

## Data-driven guarantee

Reaction visuals come from `reactionVisuals()` in `apps/studio/src/reactionEffects.ts`, fed from the
curated reaction metadata (`effects`, `energyDirection`, `category`) and the lab temperature slider.
There are no per-screen hard-coded reaction animations; unit tests (`reactionEffects.test.ts`) prove
temperature scaling, metadata gating and clamping.

## Honest limits

- Bond “spring” is a snap-in scale/emissive pop envelope, not a full per-bond physics solver.
- Temperature in the Builder motion slider only changes visual liveliness, clearly labelled in-app.
- Software WebGL on CI stays slow; added effects add at most one extra draw call while a burst is
  active, and continuous effects are CSS transforms only.
