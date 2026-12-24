import { describe, expect, it } from "vitest";
import { CLASS_PBR, elementMaterialSpec, materialClassFor, materialLibrarySummary, V7_ELEMENT_COLORS } from "./materials-v7";
import { SCENE_CAMERA_PRESETS, cameraPreset } from "./camera-presets";
import { bondCapGeometry, bondCylinderGeometry, disposeGeometryCache, geometryCacheSize, smallSphereGeometry, sphereGeometry } from "./geometry-cache";
import { qualityProfile, type QualityTier } from "./quality";

describe("v7 material library (plan §4.1)", () => {
  it("maps element classes to distinct PBR tuning and CPK colours", () => {
    const oxygen = elementMaterialSpec("O", "nonmetal");
    const iron = elementMaterialSpec("Fe", "transition-metal");
    const helium = elementMaterialSpec("He", "noble-gas");
    expect(oxygen.color).toBe(V7_ELEMENT_COLORS.O);
    expect(iron.color).toBe(V7_ELEMENT_COLORS.Fe);
    expect(materialClassFor("O", "nonmetal")).toBe("nonmetal");
    expect(materialClassFor("Fe", "transition-metal")).toBe("transition-metal");
    expect(materialClassFor("He", "noble-gas")).toBe("noble-gas");
    expect(materialClassFor("C", "nonmetal")).not.toBe("metal");
    expect(iron.metalness).toBeGreaterThan(oxygen.metalness);
    expect(iron.metalness).toBeGreaterThan(0.5);
    expect(oxygen.roughness).toBeLessThan(helium.roughness);
    for (const spec of Object.values(CLASS_PBR)) {
      expect(spec.roughness).toBeGreaterThan(0);
      expect(spec.roughness).toBeLessThanOrEqual(1);
      expect(spec.metalness).toBeGreaterThanOrEqual(0);
      expect(spec.metalness).toBeLessThanOrEqual(1);
      expect(spec.clearcoat).toBeGreaterThan(0);
      expect(spec.envMapIntensity).toBeGreaterThan(0);
    }
    expect(materialLibrarySummary().length).toBeGreaterThanOrEqual(9);
  });
  it("falls back for unknown elements without throwing", () => {
    const unknown = elementMaterialSpec("Xx");
    expect(unknown.color).toMatch(/^#/);
    expect(Number.isFinite(unknown.metalness)).toBe(true);
  });
});

describe("v7 camera presets (plan §3.6)", () => {
  it("defines finite deterministic presets for every hero scene", () => {
    for (const scene of ["home", "builder", "periodic", "periodic-detail", "reactions", "states", "sandbox", "gallery", "quests", "quiz"]) {
      const p = cameraPreset(scene);
      expect(p.scene).toBe(scene);
      expect(p.position.every(Number.isFinite)).toBe(true);
      expect(p.target.every(Number.isFinite)).toBe(true);
      expect(p.fov).toBeGreaterThan(20);
      expect(p.fov).toBeLessThan(70);
      expect(p.minDistance).toBeLessThan(p.maxDistance);
      expect(Number.isInteger(p.seed)).toBe(true);
      const dist = Math.hypot(p.position[0] - p.target[0], p.position[1] - p.target[1], p.position[2] - p.target[2]);
      expect(dist).toBeGreaterThanOrEqual(p.minDistance);
      expect(dist).toBeLessThanOrEqual(p.maxDistance);
    }
    expect(cameraPreset("does-not-exist").scene).toBe("builder");
    expect(Object.keys(SCENE_CAMERA_PRESETS).length).toBeGreaterThanOrEqual(10);
  });
});

describe("v7 geometry cache (plan §4.2)", () => {
  it("reuses geometry instances for repeated atom/bond detail levels", () => {
    disposeGeometryCache();
    const a = sphereGeometry(18);
    const b = sphereGeometry(18);
    const c = sphereGeometry(28);
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(bondCylinderGeometry(18)).toBe(bondCylinderGeometry(18));
    expect(bondCapGeometry(18)).toBe(bondCapGeometry(18));
    expect(smallSphereGeometry()).toBe(smallSphereGeometry());
    const size = geometryCacheSize();
    for (let i = 0; i < 50; i++) { sphereGeometry(18); bondCylinderGeometry(18); smallSphereGeometry(); }
    expect(geometryCacheSize()).toBe(size);
    disposeGeometryCache();
    expect(geometryCacheSize()).toBe(0);
  });
});

describe("v7 post-processing tier matrix (plan §4.3)", () => {
  it("never drops to plain: Low post off but full materials/rim/contactShadow/props/bench kept", () => {
    const tiers: QualityTier[] = ["low", "medium", "high", "ultra"];
    expect(qualityProfile("low").post).toEqual({ bloom: false, vignette: false, dof: false, shadowType: "off" });
    expect(qualityProfile("medium").post.vignette).toBe(true);
    expect(qualityProfile("medium").post.bloom).toBe(false);
    expect(qualityProfile("high").post).toMatchObject({ bloom: true, vignette: true, dof: false });
    expect(qualityProfile("ultra").post).toMatchObject({ bloom: true, vignette: true, dof: true });
    for (const tier of tiers) {
      const p = qualityProfile(tier);
      expect(p.rim).toBe(true);
      expect(p.contactShadow).toBe(true);
      expect(p.particleFraction).toBeGreaterThan(0);
      expect(p.labelMode === "rich" || p.labelMode === "plain").toBe(true);
    }
    expect(qualityProfile("low").propDensity).toBe(0);
    expect(qualityProfile("medium").propDensity).toBe(0.6);
    expect(qualityProfile("high").propDensity).toBe(1);
  });
});
