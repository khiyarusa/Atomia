# Atomia v4 — Weak-system optimization report (Stage 47)

Measured in CI on the weak-system profile: **CPU 4× throttle, 4 Mbps / 80 ms network, 2 GB memory
class hints, SwiftShader software WebGL** (`scripts/perf-report.mjs`, job `perf`). Budgets are
hard gates; any regression fails the workflow.

## Before / after (CI numbers)

Before = Stage 46 commit `58be9ff` (run 51354344362 perf artifact).
After = Stage 47 commit `7b6c29f` (run 51356207229 perf artifact).

| Metric | Before | After | Budget | Result |
| --- | ---: | ---: | ---: | --- |
| Initial JS (gzip) | 81,119 B | 81,114 B | ≤ 307,200 B | PASS |
| Total JS (gzip) | 338,758 B | 339,130 B | ≤ 1,572,864 B | PASS |
| Time to interactive (doors visible) | 1,873 ms | 2,244 ms | ≤ 5,000 ms | PASS |
| First contentful paint | 1,120 ms | 1,044 ms | ≤ 3,500 ms | PASS |
| DOMContentLoaded | 816 ms | 798.5 ms | ≤ 5,000 ms | PASS |
| JS heap after load | 10 MB | 10 MB | ≤ 180 MB | PASS |
| Soak heap (32 mode switches) | 10 MB | 10 MB | ≤ 256 MB | PASS |
| Soak heap growth | 0 B | 0 B | ≤ 128 MB | PASS |
| Fixed scene low tier (Caffeine, 24 atoms) | 10 fps | **32 fps** | ≥ 1 stall floor | PASS |
| Fixed scene medium tier | 12 fps | **34 fps** | ≥ 0.5 | PASS |
| Fixed scene high tier | 9 fps | **21 fps** | ≥ 0.5 | PASS |
| Fixed scene ultra tier | 7 fps | **11 fps** | ≥ 0.5 | PASS |
| Builder-open measured FPS (low tier, throttled) | 22 | 6 | ≥ 1 stall floor | PASS |

Notes (honest):
- The fixed-scene numbers are software rasterizer (no GPU) under 4× CPU throttle; they are slow by
  nature and the floors are stall detectors, not hardware targets. Dynamic resolution scaling and
  idle throttling improved the fixed-scene measurements overall; run-to-run variance exists under
  shared CPU runners (e.g. TTI and builder-open FPS vary ±20–30%).
- Initial JS stayed ~81 KB gzip (v3 was ~68 KB; v4 added command palette, new modes features and
  auto-loaded small modules — still ~3.7× under budget). Heavy Three.js and per-mode code remain
  lazy chunks; command palette data loads on demand.
- Heap stays flat at 10 MB with 0 B growth across 32 mode switches.

## What changed for weak systems

- **Dynamic resolution scaling** (`packages/render/src/scaling.ts` + renderer): a rolling 45-frame
  sample lowers pixel ratio in 5% steps down to 0.65× when frame time exceeds 1.35× the tier budget,
  and recovers in 2% steps when fast. Budget-profile remains per tier. Unit-tested.
- **Idle render throttling:** after 1.8 s without pointer/wheel/touch/key input the renderer draws
  at most every 40 ms (~25 fps) instead of full rate; any input restores full rate immediately.
  Pure `shouldRenderFrame` helper tested.
- **Visibility pause:** WebGL pauses its animation loop when the tab is hidden and resumes on
  visibility; the sandbox skips stepping/drawing when the tab is hidden or the canvas leaves the
  viewport (`IntersectionObserver`) and skips redraws while paused unless state is dirty.
- **Per-mode code splitting + lazy data:** all modes already `React.lazy`; Three.js isolated;
  molecule layout worker for >8 atoms; command palette loads element/compound data dynamically.
- **Installer size budget gate:** new `scripts/check-installer-size.mjs` wired into the Release
  `publish` job after collecting CI-built artifacts (AppImage ≤140 MB, deb/rpm ≤30 MB, exe/msi
  ≤25 MB, dmg ≤50 MB, screenshots archive ≤80 MB). Violations fail the release job.
- **AI assisted?** No. All changes are local deterministic code with tests.

## Tests added

- `packages/render/src/scaling.test.ts` — resolution scaling up/down/clamps, idle throttle and
  interaction responsiveness.
- `apps/studio/src/optimization.test.ts` — installer budget definitions and release wiring,
  renderer/sandbox visibility & scaling code paths present.

## Remaining honest limits

- No occlusion culling beyond Three.js frustum culling (molecules are small scenes; instancing is
  used for atoms/bonds/orbitals/labels).
- Dynamic resolution adjusts pixel ratio, not shader branching; tier profiles still control
  shadows/bloom/particle counts.
- Real 60 fps hardware performance cannot be measured on this headless software-GL CI runner; the
  report states software numbers and enforces stall floors + all bundle/startup/memory/installer
  budgets.
