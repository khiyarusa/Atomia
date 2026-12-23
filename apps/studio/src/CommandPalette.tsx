import { useEffect, useMemo, useRef, useState } from "react";
import type { MoleculeGraph } from "@atomia/chem";
import { t, type Lang, type ModeId, type StringKey } from "@atomia/ui";

interface PaletteData {
  elements: Array<{ z: number; symbol: string; name: { en: string; fa: string } }>;
  compounds: Array<{ id: string; formula: string; name: { en: string; fa: string }; graph: MoleculeGraph }>;
}
interface Entry {
  id: string;
  label: string;
  hint: string;
  icon: string;
  run: () => void;
}

const ROOM_MODES: ModeId[] = ["builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery", "about"];
const ROOM_LABEL: Partial<Record<ModeId, StringKey>> = {
  builder: "builderTitle", reactions: "reactionsTitle", periodic: "periodicTitle", states: "statesTitle",
  sandbox: "sandboxTitle", quests: "questsTitle", quiz: "quizTitle", gallery: "galleryTitle", about: "about"
};

export function CommandPalette({ open, lang, onClose, onNavigate, onOpenGraph, onStartTour, onToggleTheme, onToggleLanguage }: {
  open: boolean; lang: Lang; onClose: () => void; onNavigate: (mode: ModeId) => void;
  onOpenGraph: (graph: MoleculeGraph) => void; onStartTour: () => void;
  onToggleTheme: () => void; onToggleLanguage: () => void;
}) {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<PaletteData | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocus = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocus.current = typeof document !== "undefined" ? document.activeElement : null;
    inputRef.current?.focus();
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const previous = previousFocus.current as HTMLElement | null;
      previous?.focus?.();
    };
  }, [open, onClose]);
  useEffect(() => {
    if (!open) { setQuery(""); return; }
    if (data) return;
    let cancelled = false;
    import("@atomia/data").then((mod) => {
      if (cancelled) return;
      setData({
        elements: mod.elements.map((el) => ({ z: el.z, symbol: el.symbol, name: el.name })),
        compounds: mod.compounds.map((compound) => ({ id: compound.id, formula: compound.formula, name: compound.name, graph: compound.graph }))
      });
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [open, data]);

  const entries = useMemo<Entry[]>(() => {
    const go = (mode: ModeId) => { onClose(); onNavigate(mode); };
    const base: Entry[] = ROOM_MODES.map((mode) => ({
      id: `room-${mode}`, label: t(ROOM_LABEL[mode] ?? "appName", lang), hint: t("paletteRoom", lang), icon: "◇", run: () => go(mode)
    }));
    base.push(
      { id: "action-tour", label: t("paletteTour", lang), hint: t("paletteAction", lang), icon: "✦", run: () => { onClose(); onStartTour(); } },
      { id: "action-theme", label: t("paletteTheme", lang), hint: t("paletteAction", lang), icon: "☀", run: () => { onClose(); onToggleTheme(); } },
      { id: "action-lang", label: t("paletteLanguage", lang), hint: t("paletteAction", lang), icon: "文", run: () => { onClose(); onToggleLanguage(); } }
    );
    if (data) {
      for (const el of data.elements) {
        base.push({
          id: `el-${el.z}`, label: `${el.symbol} — ${el.name[lang]}`, hint: t("paletteElement", lang), icon: "◎",
          run: () => go("periodic")
        });
      }
      for (const compound of data.compounds) {
        base.push({
          id: `cmp-${compound.id}`, label: `${compound.name[lang]}`, hint: `${compound.formula} · ${t("paletteCompound", lang)}`, icon: "✦",
          run: () => { onClose(); onOpenGraph(compound.graph); }
        });
      }
    }
    return base;
  }, [data, lang, onClose, onNavigate, onOpenGraph, onStartTour, onToggleTheme, onToggleLanguage]);

  const needle = query.trim().toLowerCase();
  const results = useMemo(() => {
    const pool = needle
      ? entries.filter((entry) => entry.label.toLowerCase().includes(needle) || entry.hint.toLowerCase().includes(needle))
      : entries.slice(0, 12);
    return pool.slice(0, 24);
  }, [entries, needle]);

  if (!open) return null;
  return (
    <div className="dialog-backdrop palette-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="dialog palette" role="dialog" aria-modal="true" aria-labelledby="palette-title">
        <div className="palette-head">
          <h2 id="palette-title">{t("commandPalette", lang)}</h2>
          <button className="chip small-chip" onClick={onClose} aria-label={t("close", lang)}>{t("close", lang)}</button>
        </div>
        <label className="palette-search">
          <span className="sr-only">{t("searchEverything", lang)}</span>
          <input ref={inputRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder={t("searchPlaceholder", lang)} aria-label={t("searchEverything", lang)} />
        </label>
        <p className="muted small">{t("paletteHint", lang)}</p>
        {results.length === 0 ? (
          <p className="muted small" role="status">{t("noPaletteResults", lang)}</p>
        ) : (
          <ul className="palette-results" aria-label={t("paletteResults", lang)}>
            {results.map((entry) => (
              <li key={entry.id}>
                <button className="palette-item" onClick={entry.run}>
                  <span className="palette-icon" aria-hidden="true">{entry.icon}</span>
                  <span className="palette-label">{entry.label}</span>
                  <span className="palette-kind">{entry.hint}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
