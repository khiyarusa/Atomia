import { useEffect, useRef, useState } from "react";
import { t, type Lang } from "@atomia/ui";
import { prefQuality, prefersReducedMotion } from "./MoleculeScene";
import { reportCensus } from "./sceneCensus";

export interface ReactionSceneProps {
  effects: string[];
  rate: number;
  glow: number;
  color: string;
  temperature: number;
  steam: boolean;
  colorWave: boolean;
  shimmer: number;
  active: boolean;
  lang: Lang;
  energyDirection?: "exothermic" | "endothermic" | "neutral";
  timeline?: number | null;
  onContextLost?: () => void;
}

type Renderer = {
  setReaction(state: { active: boolean; effects: string[]; rate: number; glow: number; color: string; temperature: number; steam: boolean; colorWave: boolean; shimmer: number; energyDirection?: "exothermic" | "endothermic" | "neutral"; timeline?: number | null }): void;
  setQuality(tier: "low" | "medium" | "high" | "ultra", manual?: boolean): void;
  resize(): void;
  dispose(): void;
};

/** Stage 53 — true 3D glass reaction scene with pooled bubbles/steam/precipitate particles. */
export function ReactionScene(props: ReactionSceneProps) {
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
    import("@atomia/render/lab-renderer").then(({ createReactionRenderer }) => {
      if (cancelled) return;
      try {
        const current = propsRef.current;
        renderer = createReactionRenderer(container, {
          reducedMotion: prefersReducedMotion(),
          quality: prefQuality() === "auto" ? undefined : prefQuality() as "low" | "medium" | "high" | "ultra",
          onContextLost: () => { setFailed(true); propsRef.current.onContextLost?.(); }
        }) as unknown as Renderer;
        rendererRef.current = renderer;
        renderer.setReaction({ ...current });
        renderer.resize();
        setReady(true);
      } catch { if (!cancelled) setFailed(true); }
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; if (renderer) { rendererRef.current = null; renderer.dispose(); } };
  }, [failed, retryKey]);

  useEffect(() => {
    if (!ready || !rendererRef.current) return;
    rendererRef.current.setReaction({
      active: props.active, effects: props.effects, rate: props.rate, glow: props.glow, color: props.color,
      temperature: props.temperature, steam: props.steam, colorWave: props.colorWave, shimmer: props.shimmer,
      energyDirection: props.energyDirection ?? "neutral", timeline: props.timeline ?? null
    });
  }, [ready, props.active, props.effects, props.rate, props.glow, props.color, props.temperature, props.steam, props.colorWave, props.shimmer, props.energyDirection, props.timeline]);

  useEffect(() => {
    const tier = prefQuality() === "auto" ? "medium" : prefQuality();
    reportCensus({ scene: "reactions", tier, atoms: 3, elements: 0, bonds: 0, labels: 2, particles: 1, props: 5, lights: 4 });
  }, [ready, props.effects, props.active]);

  if (failed) {
    return (
      <div className="molecule-scene molecule-fallback reaction-fallback" role="status">
        <div className="molecule-fallback-card">
          <strong>{t("webglFallbackTitle", props.lang)}</strong>
          <span>{t("webglFallbackBody", props.lang)}</span>
          <p className="molecule-text-desc" dir="auto">{t("reactionSceneText", props.lang).replace("{temp}", String(Math.round(props.temperature)))}</p>
          <button className="chip small-chip" onClick={() => { setFailed(false); setRetryKey((k) => k + 1); }}>{t("retry3d", props.lang)}</button>
        </div>
      </div>
    );
  }
  return <div ref={containerRef} className="molecule-scene reaction-3d-scene" dir="ltr" role="img" aria-label={t("reactionScene3d", props.lang)} data-scene-ready={ready ? "1" : "0"} />;
}
