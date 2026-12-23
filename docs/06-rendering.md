# Rendering (gorgeous + optimized)
Three.js WebGL: InstancedMesh for atoms/bonds/particles (1000s of atoms = few draw calls), MeshPhysicalMaterial (clearcoat gloss), environment lighting, soft shadows (one directional, PCF), bloom (half-res), FXAA/MSAA by tier.
Adaptive quality: auto tier (low/med/high/ultra) from FPS probe; pixel-ratio cap, particle count, post toggles. 60fps target on integrated GPU; budgets: draw calls <60, JS frame <8ms, bundle <1.5MB gzip initial.
Atom labels: SDF text sprites, symbol always readable. Camera: orbit with damping, focus animation, reduced-motion respect.
Heavy renders/screenshots/video: GitHub Actions only.
