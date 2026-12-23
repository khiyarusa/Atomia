import { useEffect, useRef, useState } from "react";
import { elementBySymbol } from "@atomia/data";
import { addSandboxParticle, createSandbox, hasBondBetweenElements, particleRadius, removeLastSandboxParticle, resetSandboxState, SANDBOX_MAX_PARTICLES, sandboxQualityLevel, stepSandbox, type SandboxState } from "@atomia/render";
import { markSandboxSolved, sandboxSolved } from "./modeProgress";
import { pushToast } from "./toast";
import { formatNumber, t, type Lang } from "@atomia/ui";
const ADDABLE = ["H", "C", "N", "O", "Cl", "Na"];
export function SandboxLab({ lang }: { lang: Lang }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<SandboxState | null>(null);
  const paramsRef = useRef({ heat: 0.25, gravity: 0.15 });
  const pausedRef = useRef(false);
  const [heat, setHeat] = useState(0.25);
  const [gravity, setGravity] = useState(0.15);
  const [paused, setPaused] = useState(false);
  const [stats, setStats] = useState({ particles: 0, bonds: 0 });
  const [solved, setSolved] = useState<string[]>(() => sandboxSolved());
  paramsRef.current = { heat, gravity };
  pausedRef.current = paused;
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const reduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    canvas.width = canvas.parentElement?.clientWidth || 640;
    canvas.height = canvas.parentElement?.clientHeight || 420;
    const state = createSandbox(canvas.width, canvas.height, 54, 2024);
    stateRef.current = state;
    if (reduced) setPaused(true);
    let last = performance.now(); let lastStats = 0; let raf = 0;
    function draw() {
      const ctx = canvas!.getContext("2d"); if (!ctx) return;
      const { width, height } = canvas!;
      ctx.clearRect(0, 0, width, height);
      const gradient = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.max(width, height));
      gradient.addColorStop(0, "rgba(30, 41, 70, 0.55)"); gradient.addColorStop(1, "rgba(7, 11, 22, 0.2)");
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
      const byId = new Map(state.particles.map((p) => [p.id, p]));
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(203, 213, 225, 0.75)";
      for (const bond of state.bonds) {
        const a = byId.get(bond.a); const b = byId.get(bond.b); if (!a || !b) continue;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      for (const p of state.particles) {
        const r = particleRadius(p.element);
        const color = elementBySymbol(p.element)?.color ?? "#94a3b8";
        ctx.fillStyle = "rgba(4, 8, 18, 0.55)"; ctx.beginPath(); ctx.arc(p.x, p.y, r + 2, 0, Math.PI * 2); ctx.fill();
        const g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, 1, p.x, p.y, r);
        g.addColorStop(0, "rgba(255,255,255,0.98)"); g.addColorStop(0.32, color); g.addColorStop(0.86, color); g.addColorStop(1, "rgba(11,16,32,0.92)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.ellipse(p.x - r * 0.34, p.y - r * 0.4, r * 0.22, r * 0.14, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0b1020"; ctx.font = `800 ${Math.max(8, r)}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(p.element, p.x, p.y + 0.5);
      }
    }
    function loop(now: number) {
      const dt = (now - last) / 1000; last = now;
      if (!pausedRef.current) stepSandbox(state, dt, paramsRef.current);
      draw();
      if (now - lastStats > 250) {
        lastStats = now;
        setStats({ particles: state.particles.length, bonds: state.bonds.length });
        const achieved: string[] = [];
        if (hasBondBetweenElements(state, "H", "H")) achieved.push("H2");
        if (hasBondBetweenElements(state, "Na", "Cl")) achieved.push("salt");
        if (paramsRef.current.heat < 0.3 && state.bonds.length >= 7) achieved.push("cold");
        if (achieved.length > 0) setSolved((prev) => {
          let next = prev;
          for (const goal of achieved) next = markSandboxSolved(goal);
          return next.length === prev.length ? prev : [...next];
        });
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    function resize() {
      if (!canvas!.parentElement) return;
      canvas!.width = canvas!.parentElement.clientWidth || 640; canvas!.height = canvas!.parentElement.clientHeight || 420;
      state.width = canvas!.width; state.height = canvas!.height;
    }
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  function addAtom(element: string) {
    const state = stateRef.current;
    if (!state) return;
    if (state.particles.length >= SANDBOX_MAX_PARTICLES) {
      pushToast(t("particleCapReached", lang).replace("{max}", formatNumber(SANDBOX_MAX_PARTICLES, lang)), "info");
      return;
    }
    addSandboxParticle(state, element);
    setStats({ particles: state.particles.length, bonds: state.bonds.length });
  }
  function stepOnce() {
    const state = stateRef.current;
    if (!state) return;
    stepSandbox(state, 1 / 60, paramsRef.current);
    setStats({ particles: state.particles.length, bonds: state.bonds.length });
  }
  function undoAtom() {
    if (!stateRef.current) return;
    removeLastSandboxParticle(stateRef.current);
    setStats({ particles: stateRef.current.particles.length, bonds: stateRef.current.bonds.length });
  }
  const quality = stateRef.current ? sandboxQualityLevel(stateRef.current) : "full";
  const qualityLabel = quality === "full" ? t("sandboxQualityFull", lang) : quality === "reduced" ? t("sandboxQualityReduced", lang) : t("sandboxQualityMinimal", lang);
  const goals: Array<[string, string]> = [
    ["H2", t("sandboxGoalH2", lang)],
    ["salt", t("sandboxGoalSalt", lang)],
    ["cold", t("sandboxGoalCold", lang)]
  ];
  return (
    <main className="states">
      <div className="explorer-head"><div><h1>{t("sandboxTitle", lang)}</h1><p className="muted">{t("sandboxHint", lang)}</p></div></div>
      <div className="reaction-layout">
        <section className="stage-panel sandbox-stage" aria-label={t("sandboxTitle", lang)}>
          <canvas ref={canvasRef} className="sandbox-canvas" dir="ltr" />
          <div className="sandbox-stats">
            <span className="stat">{t("particlesLabel", lang)}: {formatNumber(stats.particles, lang)}</span>
            <span className="stat">{t("bondsLabel", lang)}: {formatNumber(stats.bonds, lang)}</span>
            <span className="stat">{t("sandboxLoad", lang)}: {qualityLabel}</span>
          </div>
        </section>
        <aside className="builder-side">
          <section className="panel-card">
            <h2>{t("addParticle", lang)}</h2>
            <div className="palette">
              {ADDABLE.map((symbol) => { const info = elementBySymbol(symbol); return (
                <button key={symbol} className="atom-button" onClick={() => addAtom(symbol)} aria-label={`${t("addParticle", lang)} ${info?.name[lang] ?? symbol}`}>
                  <span className="atom-dot" style={{ background: info?.color ?? "#94a3b8" }}>{symbol}</span>
                  <span className="atom-name">{info?.name[lang] ?? symbol}</span>
                </button>
              ); })}
            </div>
          </section>
          <section className="panel-card">
            <h2>{t("physicsControls", lang)}</h2>
            <label className="slider-row"><span>{t("heat", lang)}: <strong>{formatNumber(heat * 100, lang)}%</strong></span>
              <input type="range" min={0} max={1} step={0.05} value={heat} onChange={(event) => setHeat(Number(event.target.value))} aria-label={t("heat", lang)} />
            </label>
            <label className="slider-row"><span>{t("gravity", lang)}: <strong>{formatNumber(gravity * 100, lang)}%</strong></span>
              <input type="range" min={0} max={1} step={0.05} value={gravity} onChange={(event) => setGravity(Number(event.target.value))} aria-label={t("gravity", lang)} />
            </label>
            <p className="muted small">{t("sandboxTip", lang)}</p>
            <div className="builder-actions">
              <button className="chip" onClick={() => setPaused((value) => !value)}>{paused ? t("resume", lang) : t("pause", lang)}</button>
              <button className="chip" onClick={stepOnce} disabled={stats.particles === 0}>{t("stepSim", lang)}</button>
              <button className="chip" onClick={undoAtom} disabled={stats.particles === 0}>{t("undoAdd", lang)}</button>
              <button className="chip" onClick={() => { if (stateRef.current) { resetSandboxState(stateRef.current, 54); setStats({ particles: stateRef.current.particles.length, bonds: 0 }); } }}>{t("resetSim", lang)}</button>
            </div>
          </section>
          <section className="panel-card">
            <h2>{t("sandboxGoals", lang)}</h2>
            <ul className="compact-list" aria-live="polite">
              {goals.map(([id, label]) => <li key={id} className={solved.includes(id) ? "goal-done" : ""}>{solved.includes(id) ? "✅" : "○"} {label}</li>)}
            </ul>
            <p className="muted small">{t("modeProgressSaved", lang)}</p>
          </section>
        </aside>
      </div>
    </main>
  );
}
