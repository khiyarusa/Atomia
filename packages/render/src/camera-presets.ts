// Stage 71 — deterministic camera presets per hero scene (plan §3.6, §5.1).
// Data only so screenshots/census are comparable run-to-run and tests can assert bounds.
export interface CameraPreset { scene: string; position: [number, number, number]; target: [number, number, number]; fov: number; minDistance: number; maxDistance: number; seed: number; }

export const SCENE_CAMERA_PRESETS: Record<string, CameraPreset> = {
  home: { scene: "home", position: [0.2, 1.5, 6.8], target: [0, 0.1, 0], fov: 42, minDistance: 2.5, maxDistance: 26, seed: 1701 },
  builder: { scene: "builder", position: [0, 1.6, 7.5], target: [0, 0, 0], fov: 42, minDistance: 2.5, maxDistance: 26, seed: 1702 },
  periodic: { scene: "periodic", position: [0, 0.9, 6.2], target: [0, 0, 0], fov: 42, minDistance: 2.5, maxDistance: 26, seed: 1703 },
  "periodic-detail": { scene: "periodic-detail", position: [0, 0.6, 5.4], target: [0, 0, 0], fov: 40, minDistance: 2.5, maxDistance: 26, seed: 1704 },
  reactions: { scene: "reactions", position: [0.2, 2.4, 8.2], target: [0, 0.15, 0], fov: 42, minDistance: 4.5, maxDistance: 16, seed: 1705 },
  states: { scene: "states", position: [0.4, 2.5, 7.6], target: [0, 0.2, 0], fov: 42, minDistance: 4.5, maxDistance: 16, seed: 1706 },
  sandbox: { scene: "sandbox", position: [0.2, 2.2, 9.4], target: [0, 0, 0], fov: 42, minDistance: 4.5, maxDistance: 16, seed: 1707 },
  gallery: { scene: "gallery", position: [0, 1.5, 7.2], target: [0, 0, 0], fov: 42, minDistance: 2.5, maxDistance: 26, seed: 1708 },
  quests: { scene: "quests", position: [0, 1.0, 6.6], target: [0, 0, 0], fov: 42, minDistance: 2.5, maxDistance: 26, seed: 1709 },
  quiz: { scene: "quiz", position: [0, 1.0, 6.4], target: [0, 0, 0], fov: 42, minDistance: 2.5, maxDistance: 26, seed: 1710 }
};

export function cameraPreset(scene: string): CameraPreset {
  return SCENE_CAMERA_PRESETS[scene] ?? SCENE_CAMERA_PRESETS.builder;
}
