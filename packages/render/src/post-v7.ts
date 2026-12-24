// Stage 71 — tier-gated post-processing (plan §4.3).
// Ultra: bloom + DOF + vignette; High: bloom + vignette; Medium: vignette;
// Low: post off (richness comes from materials/lighting/geometry).
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import type { QualityTier } from "./quality";
import { qualityProfile } from "./quality";

/** High-threshold bloom so glow lands on highlights/effects, not the whole scene. */
export const VIGNETTE_SHADER = {
  uniforms: { tDiffuse: { value: null as THREE.Texture | null }, strength: { value: 0.28 }, offset: { value: 0.9 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float strength; uniform float offset; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; float v = smoothstep(offset, offset - 0.55, length(d) * 1.25);
      gl_FragColor = vec4(c.rgb * mix(1.0 - strength, 1.0, v), c.a); }`
};

export interface PostPipeline {
  render(): void;
  setSize(width: number, height: number): void;
  setTheme(theme: "night" | "day"): void;
  getStats(): { bloom: boolean; dof: boolean; vignette: boolean; passes: number };
  dispose(): void;
}

export function createPostPipeline(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, tier: QualityTier): PostPipeline | null {
  const profile = qualityProfile(tier).post;
  if (!profile.bloom && !profile.vignette && !profile.dof) return null;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  let bloomPass: UnrealBloomPass | null = null;
  let dofPass: BokehPass | null = null;
  let vignettePass: ShaderPass | null = null;
  if (profile.bloom) {
    const size = new THREE.Vector2(1, 1);
    bloomPass = new UnrealBloomPass(size, 0.36, 0.55, 0.86);
    composer.addPass(bloomPass);
  }
  if (profile.dof) {
    dofPass = new BokehPass(scene, camera, { focus: 8.0, aperture: 0.00012, maxblur: 0.006 });
    composer.addPass(dofPass);
  }
  if (profile.vignette) {
    vignettePass = new ShaderPass(VIGNETTE_SHADER);
    vignettePass.uniforms.strength.value = 0.26;
    composer.addPass(vignettePass);
  }
  // Stage 75 fix: final OutputPass applies ACES tone mapping + sRGB encoding after the linear composer chain.
  const outputPass = new OutputPass();
  composer.addPass(outputPass);
  let passes = composer.passes.length;
  return {
    render() { composer.render(); },
    setSize(width: number, height: number) {
      composer.setSize(width, height);
      bloomPass?.resolution?.set(width, height);
      dofPass?.setSize(width, height);
    },
    setTheme(theme: "night" | "day") {
      // Light lab: gentler bloom/vignette so airy highlights stay unclipped.
      if (bloomPass) bloomPass.strength = theme === "day" ? 0.2 : 0.36;
      if (vignettePass) vignettePass.uniforms.strength.value = theme === "day" ? 0.14 : 0.26;
    },
    getStats() { return { bloom: Boolean(bloomPass), dof: Boolean(dofPass), vignette: Boolean(vignettePass), passes }; },
    dispose() {
      bloomPass?.dispose(); dofPass?.dispose(); vignettePass?.dispose(); outputPass.dispose();
      composer.dispose();
      passes = 0;
    }
  };
}
