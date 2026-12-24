import { useId, useState, type CSSProperties, type ReactNode } from "react";

/** Animated accessible switch (role=switch) used by settings and the design-system page. */
export function Toggle({ checked, onChange, label, hint, disabled }: {
  checked: boolean; onChange: (next: boolean) => void; label: string; hint?: string; disabled?: boolean;
}) {
  const id = useId();
  return (
    <label className={`toggle-row ${disabled ? "is-disabled" : ""}`} htmlFor={id}>
      <span className="toggle-copy">
        <span className="toggle-label">{label}</span>
        {hint && <span className="toggle-hint">{hint}</span>}
      </span>
      <input id={id} className="toggle-input" type="checkbox" role="switch" aria-checked={checked}
        checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
      <span className="toggle-track" aria-hidden="true"><span className="toggle-thumb" /></span>
    </label>
  );
}

/** Shimmer skeleton for loading states (no layout shift, screen-reader friendly). */
export function Skeleton({ width = "100%", height = 16, radius = 8, className = "" }: {
  width?: string | number; height?: string | number; radius?: string | number; className?: string;
}) {
  return <span className={`skeleton ${className}`} style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}

/** Accessible tooltip attached to a focusable trigger or text span. */
export function Tooltip({ content, children }: { content: string; children: ReactNode }) {
  return (
    <span className="tooltip-anchor">
      {children}
      <span role="tooltip" className="tooltip-bubble">{content}</span>
    </span>
  );
}

/** Animated pill tabs (role=tablist) with a sliding active indicator. */
export function Tabs({ tabs, active, onChange, label }: {
  tabs: Array<{ id: string; label: string }>; active: string; onChange: (id: string) => void; label: string;
}) {
  return (
    <div className="sliding-tabs" role="tablist" aria-label={label}>
      {tabs.map((tab) => (
        <button key={tab.id} role="tab" aria-selected={active === tab.id} className={`sliding-tab ${active === tab.id ? "active" : ""}`}
          onClick={() => onChange(tab.id)}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/** Slider with a live animated value bubble. */
export function Slider({ label, value, min, max, step = 1, onChange, format }: {
  label: string; value: number; min: number; max: number; step?: number; onChange: (value: number) => void; format?: (value: number) => string;
}) {
  const [bump, setBump] = useState(0);
  const pct = max === min ? 0 : Math.round(((value - min) / (max - min)) * 100);
  return (
    <label className="slider-row slider-v6">
      <span className="slider-head"><span>{label}</span><strong className="slider-bubble" key={bump} dir="ltr">{format ? format(value) : value}</strong></span>
      <span className="slider-track" style={{ "--fill": `${pct}%` } as CSSProperties}>
        <input type="range" min={min} max={max} step={step} value={value} aria-label={label}
          onChange={(event) => { onChange(Number(event.target.value)); setBump((n) => n + 1); }} />
      </span>
    </label>
  );
}
