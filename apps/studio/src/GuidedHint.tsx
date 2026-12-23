import { useState } from "react";
import { t, type Lang, type StringKey } from "@atomia/ui";

const HINTS_KEY = "atomia.hints.v1";
function loadDismissed(): string[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(HINTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch { return []; }
}
function saveDismissed(ids: string[]): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.setItem(HINTS_KEY, JSON.stringify(ids.slice(-50))); } catch { /* quota */ }
}
export function isHintDismissed(id: string): boolean { return loadDismissed().includes(id); }
export function clearHintsForTests(): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.removeItem(HINTS_KEY); } catch { /* ignore */ }
}

/** Contextual tip that disappears for good once dismissed (persisted on this device). */
export function GuidedHint({ id, lang, messageKey }: { id: string; lang: Lang; messageKey: StringKey }) {
  const [hidden, setHidden] = useState<boolean>(() => isHintDismissed(id));
  if (hidden) return null;
  function dismiss() {
    const next = Array.from(new Set([...loadDismissed(), id]));
    saveDismissed(next);
    setHidden(true);
  }
  return (
    <aside className="hint-banner" role="note" data-hint={id}>
      <span aria-hidden="true">💡</span>
      <p>{t(messageKey, lang)}</p>
      <button className="chip small-chip" onClick={dismiss}>{t("gotItDismiss", lang)}</button>
    </aside>
  );
}
