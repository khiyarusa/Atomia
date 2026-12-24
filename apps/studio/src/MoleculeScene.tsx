import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import type { MoleculeRenderer, MoleculeRepresentation, MoleculeVisual } from "@atomia/render";
import { elementBySymbol } from "@atomia/data";
import { t, type Lang } from "@atomia/ui";
import { moleculeCensus } from "./sceneManifests";
import { reportCensus } from "./sceneCensus";

type Tier = "low" | "medium" | "high" | "ultra";
const TIERS: Tier[] = ["low", "medium", "high", "ultra"];

export function preferredQuality(): "auto" | Tier {
  if (typeof window === "undefined") return "auto";
  try {
    if (localStorage.getItem("atomia.batterySaver") === "on") return "low";
    const query = new URLSearchParams(window.location.search).get("quality");
    if (query && (TIERS as string[]).includes(query)) return query as Tier;
    const stored = localStorage.getItem("atomia.quality");
    if (stored && (TIERS as string[]).includes(stored)) return stored as Tier;
  } catch { /* storage blocked */ }
  return "auto";
}

export function isWeakDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  return ((nav.hardwareConcurrency ?? 8) <= 2) || ((nav.deviceMemory ?? 8) <= 2);
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function describeMolecule(visual: MoleculeVisual, lang: Lang): string {
  const counts = new Map<string, number>();
  for (const atom of visual.atoms) counts.set(atom.element, (counts.get(atom.element) ?? 0) + 1);
  const elements = Array.from(counts.entries()).map(([element, count]) => count > 1 ? `${element}${count}` : element).join(" ");
  return t("moleculeTextFallback", lang)
    .replace("{atoms}", String(visual.atoms.length))
    .replace("{bonds}", String(visual.bonds.length))
    .replace("{elements}", elements || "—");
}

export interface MoleculeSceneProps {
  visual: MoleculeVisual;
  selectedAtom?: number | null;
  lang: Lang;
  className?: string;
  ariaLabel?: string;
  autoRotate?: boolean;
  interactive?: boolean;
  showLabels?: boolean;
  showOrbitals?: boolean;
  showParticles?: boolean;
  showCloud?: boolean;
  lifeEnabled?: boolean;
  temperature?: number;
  quality?: string;
  reducedMotion?: boolean;
  onAtomClick?: (index: number) => void;
  onSnapBond?: (from: number, to: number) => void;
  onHoverAtom?: (index: number | null) => void;
  onContextLost?: () => void;
  onQualityChange?: (tier: string) => void;
  deferMs?: number;
  accentColor?: string;
  representation?: MoleculeRepresentation;
  narrate?: boolean;
  sceneId?: string;
  rendererRef?: { current: MoleculeRenderer | null };
  onReady?: (renderer: MoleculeRenderer) => void;
}

/**
 * Stage 51 — the one shared true-3D molecule surface used by every screen.
 * Loads the Three.js renderer lazily (keeps first paint light) and never falls
 * back to a flat/paper 2D molecule drawing: if WebGL is unavailable or lost it
 * shows an honest fa/en message, retry button and a plain text description.
 */
export function MoleculeScene({
  visual, selectedAtom = null, lang, className, ariaLabel, autoRotate = true, interactive = true, showLabels = true,
  showOrbitals = true, showParticles = true, showCloud = false, lifeEnabled = true, temperature = 0.45,
  quality = "auto", reducedMotion, onAtomClick, onSnapBond, onHoverAtom, onContextLost,
  onQualityChange, deferMs = 0, accentColor, representation = "ball-stick", narrate = true, sceneId = "scene", rendererRef, onReady
}: MoleculeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const localRendererRef = useRef<MoleculeRenderer | null>(null);
  const ref = rendererRef ?? localRendererRef;
  const [failed, setFailed] = useState<"unsupported" | "lost" | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [ready, setReady] = useState(false);
  const [hovered, setHovered] = useState<{ index: number; x: number; y: number } | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const propsRef = useRef({ accentColor });
  propsRef.current = { accentColor };
  const callbacksRef = useRef({ onAtomClick, onSnapBond, onHoverAtom, onContextLost, onReady, onQualityChange });
  callbacksRef.current = { onAtomClick, onSnapBond, onHoverAtom, onContextLost, onReady, onQualityChange };
  const description = useMemo(() => describeMolecule(visual, lang), [visual, lang]);
  const reduced = reducedMotion ?? prefersReducedMotion();

  useEffect(() => {
    if (failed) return;
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let renderer: MoleculeRenderer | null = null;
    let timer: number | null = null;
    setReady(false);
    const startLoad = () => import("@atomia/render/renderer").then(({ createMoleculeRenderer }) => {
      if (cancelled) return;
      try {
        renderer = createMoleculeRenderer(container, {
          reducedMotion: reduced,
          autoRotate,
          interactive,
          showLabels,
          onAtomClick: (index) => { if (interactive) callbacksRef.current.onAtomClick?.(index); },
          onSnapBond: (from, to) => { if (interactive) callbacksRef.current.onSnapBond?.(from, to); },
          onHoverAtom: (index) => {
            if (!interactive) return;
            callbacksRef.current.onHoverAtom?.(index);
            setHovered(index === null ? null : { index, x: pointerRef.current.x, y: pointerRef.current.y });
          },
          onQualityChange: (tier) => callbacksRef.current.onQualityChange?.(tier),
          accentColor: propsRef.current.accentColor,
          onContextLost: () => {
            callbacksRef.current.onContextLost?.();
            setFailed("lost");
          }
        });
        ref.current = renderer;
        renderer.setMolecule(visual);
        renderer.setSelected(selectedAtom);
        renderer.setLife?.(lifeEnabled);
        renderer.setTemperature?.(temperature);
        renderer.setOrbitals?.(showOrbitals);
        renderer.setParticles?.(showParticles);
        renderer.setCloud?.(showCloud);
        if (quality !== "auto" && (TIERS as string[]).includes(quality)) renderer.setQuality(quality as Tier, true);
        else if (quality === "auto") renderer.setQuality(renderer.getQuality() as Tier, false);
        setReady(true);
        callbacksRef.current.onReady?.(renderer);
      } catch {
        if (!cancelled) setFailed("unsupported");
      }
    }).catch(() => { if (!cancelled) setFailed("unsupported"); });
    if (deferMs > 0) timer = window.setTimeout(startLoad, deferMs);
    else startLoad();
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
      if (renderer) {
        if (ref.current === renderer) ref.current = null;
        renderer.dispose();
      }
    };
    // Renderer instance is recreated only for retry/language-independent scene config.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed, retryKey]);

  // Live updates without rebuilding the WebGL context.
  useEffect(() => {
    if (!ready || !ref.current) return;
    ref.current.setMolecule(visual);
  }, [visual, ready, ref]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    ref.current.setSelected(selectedAtom);
  }, [selectedAtom, ready, ref]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    ref.current.setAccent?.(accentColor ?? null);
  }, [accentColor, ready, ref]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    ref.current.setLife?.(lifeEnabled);
    ref.current.setTemperature?.(temperature);
    ref.current.setOrbitals?.(showOrbitals);
    ref.current.setParticles?.(showParticles);
    ref.current.setCloud?.(showCloud);
    ref.current.setRepresentation?.(representation);
  }, [lifeEnabled, temperature, showOrbitals, showParticles, showCloud, representation, ready, ref]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const tier = quality !== "auto" && (TIERS as string[]).includes(quality) ? quality as Tier : ref.current.getQuality() as Tier;
    ref.current.setQuality(tier, quality !== "auto");
  }, [quality, ready, ref]);
  useEffect(() => {
    const pref = preferredQuality();
    const tier = quality !== "auto" && (TIERS as string[]).includes(quality) ? quality : pref === "auto" ? "medium" : pref;
    reportCensus(moleculeCensus(sceneId, visual, { tier, labels: showLabels, particles: showParticles }));
  }, [visual, sceneId, quality, showLabels, showParticles]);

  if (failed) {
    return (
      <div className={`molecule-scene molecule-fallback ${className ?? ""}`} role="status" data-webgl-fallback={failed}>
        <div className="molecule-fallback-card">
          <strong>{failed === "lost" ? t("webglContextLost", lang) : t("webglFallbackTitle", lang)}</strong>
          <span>{failed === "unsupported" ? t("webglFallbackBody", lang) : ""}</span>
          <p className="molecule-text-desc" dir="auto">{description}</p>
          <button
            className="chip small-chip"
            onClick={() => { setFailed(null); setRetryKey((key) => key + 1); }}
          >{t("retry3d", lang)}</button>
        </div>
      </div>
    );
  }
  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const renderer = ref.current;
    if (!renderer) return;
    const step = 0.16;
    switch (event.key) {
      case "ArrowLeft": event.preventDefault(); renderer.orbit?.(step, 0); break;
      case "ArrowRight": event.preventDefault(); renderer.orbit?.(-step, 0); break;
      case "ArrowUp": event.preventDefault(); renderer.orbit?.(0, step); break;
      case "ArrowDown": event.preventDefault(); renderer.orbit?.(0, -step); break;
      case "+": case "=": event.preventDefault(); renderer.zoom?.(0.88); break;
      case "-": case "_": event.preventDefault(); renderer.zoom?.(1.14); break;
      case "0": case "Home": event.preventDefault(); renderer.resetView?.(); break;
      default: break;
    }
  }
  const hoveredAtom = hovered ? visual.atoms[hovered.index] : null;
  const hoveredInfo = hoveredAtom ? elementBySymbol(hoveredAtom.element) : null;
  return (
    <div
      ref={containerRef}
      className={`molecule-scene molecule-canvas ${className ?? ""}`}
      dir="ltr"
      role="img"
      aria-label={ariaLabel ?? t("molecule3dView", lang)}
      data-scene-ready={ready ? "1" : "0"}
      data-scene-census={sceneId}
      tabIndex={0}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHovered(null)}
      onKeyDown={handleKeyDown}
      aria-description={t("sceneKeyboardHint", lang)}
    >
      {narrate && <span className="sr-only" role="status" aria-live="polite">{description}</span>}
      {hovered && hoveredAtom && (
        <div className="scene-hover-badge" style={{ left: hovered.x + 14, top: hovered.y - 30 }} aria-hidden="true">
          <strong dir="ltr">{hoveredAtom.element}</strong>
          <span>{hoveredInfo?.name[lang] ?? hoveredAtom.label ?? hoveredAtom.element}</span>
        </div>
      )}
    </div>
  );
}

export const prefQuality = preferredQuality;
