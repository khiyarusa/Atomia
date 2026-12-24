import { useEffect, useRef, useState } from "react";
import { t, type Lang } from "@atomia/ui";
import { prefQuality, prefersReducedMotion } from "./MoleculeScene";
import { reportCensus } from "./sceneCensus";

export interface StateSceneProps {
  phase: "solid" | "liquid" | "gas" | "plasma" | "unknown";
  temperature: number;
  pressure: number;
  speedFactor: number;
  color: string;
  substanceKey: string;
  substanceName: string;
  particleCount: number;
  lang: Lang;
}

type Renderer = {
  setState(state: { phase: "solid" | "liquid" | "gas" | "plasma" | "unknown"; temperature: number; pressure: number; speedFactor: number; color: string; substanceKey: string }): void;
  resize(): void;
  dispose(): void;
};

/** Stage 53 — true 3D particle chamber; temperature/pressure change speed, spacing and color. */
export function StateScene(props: StateSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    if (failed) return;
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let renderer: Renderer | null = null;
    setReady(false);
    import("@atomia/render/lab-renderer").then(({ createStatesRenderer }) => {
      if (cancelled) return;
      try {
        const current = propsRef.current;
        renderer = createStatesRenderer(container, {
          reducedMotion: prefersReducedMotion(),
          quality: prefQuality() === "auto" ? undefined : prefQuality() as "low" | "medium" | "high" | "ultra",
          onContextLost: () => setFailed(true)
        }) as unknown as Renderer;
        rendererRef.current = renderer;
        renderer.setState({
          phase: current.phase, temperature: current.temperature, pressure: current.pressure,
          speedFactor: current.speedFactor, color: current.color, substanceKey: current.substanceKey
        });
        renderer.resize();
        setReady(true);
      } catch { if (!cancelled) setFailed(true); }
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; if (renderer) { rendererRef.current = null; renderer.dispose(); } };
  }, [failed, retryKey]);

  useEffect(() => {
    if (!ready || !rendererRef.current) return;
    rendererRef.current.setState({
      phase: props.phase, temperature: props.temperature, pressure: props.pressure,
      speedFactor: props.speedFactor, color: props.color, substanceKey: props.substanceKey
    });
  }, [ready, props.phase, props.temperature, props.pressure, props.speedFactor, props.color, props.substanceKey]);

  useEffect(() => {
    const tier = prefQuality() === "auto" ? "medium" : prefQuality();
    reportCensus({ scene: "states", tier, atoms: props.particleCount, elements: 1, bonds: 0, labels: 1, particles: 1, props: 4, lights: 4 });
  }, [ready, props.phase, props.particleCount]);

  if (failed) {
    return (
      <div className="molecule-scene molecule-fallback states-fallback" role="status">
        <div className="molecule-fallback-card">
          <strong>{t("webglFallbackTitle", props.lang)}</strong>
          <span>{t("webglFallbackBody", props.lang)}</span>
          <p className="molecule-text-desc" dir="auto">{t("statesSceneText", props.lang)
            .replace("{count}", String(props.particleCount))
            .replace("{phase}", t(`phase_${props.phase}` as "phase_solid", props.lang))
            .replace("{temp}", String(Math.round(props.temperature)))
            .replace("{pressure}", String(props.pressure))}</p>
          <button className="chip small-chip" onClick={() => { setFailed(false); setRetryKey((k) => k + 1); }}>{t("retry3d", props.lang)}</button>
        </div>
      </div>
    );
  }
  return <div ref={containerRef} className="molecule-scene states-3d-scene" dir="ltr" role="img" aria-label={`${t("statesScene3d", props.lang)} — ${props.substanceName}`} data-scene-ready={ready ? "1" : "0"} />;
}
