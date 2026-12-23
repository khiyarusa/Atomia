import { useEffect, useRef, type ReactNode } from "react";
import { t, type Lang } from "@atomia/ui";
import { useToastStore } from "./toast";

export function ToastHost({ lang }: { lang: Lang }) {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);
  return (
    <div className="toast-region" role="status" aria-live="polite" aria-label={t("toastRegion", lang)}>
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.tone}`}>
          <span>{toast.message}</span>
          <button className="toast-close" onClick={() => dismiss(toast.id)} aria-label={t("close", lang)}>×</button>
        </div>
      ))}
    </div>
  );
}

export function LoadingState({ label }: { label: string }) {
  return (
    <div className="state-view state-loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <p className="muted">{label}</p>
    </div>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <section className="state-view state-empty">
      <h2>{title}</h2>
      {hint && <p className="muted">{hint}</p>}
      {action}
    </section>
  );
}

export function ErrorState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <section className="state-view state-error" role="alert">
      <span className="state-error-icon" aria-hidden="true">⚠</span>
      <h2>{title}</h2>
      <p className="muted">{message}</p>
      {action}
    </section>
  );
}

export function ConfirmDialog({ open, lang, title, body, confirmLabel, cancelLabel, danger, onConfirm, onCancel }: {
  open: boolean; lang: Lang; title: string; body: string; confirmLabel?: string; cancelLabel?: string;
  danger?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<Element | null>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;
  useEffect(() => {
    if (!open) return;
    previousFocus.current = typeof document !== "undefined" ? document.activeElement : null;
    cancelRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCancelRef.current();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const previous = previousFocus.current as HTMLElement | null;
      previous?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return (
    <div className="dialog-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby="dialog-body">
        <h2 id="dialog-title">{title}</h2>
        <p id="dialog-body" className="muted">{body}</p>
        <div className="dialog-actions">
          <button ref={cancelRef} className="chip" onClick={onCancel}>{cancelLabel ?? t("dialogCancel", lang)}</button>
          <button className={danger ? "primary danger-primary" : "primary"} onClick={onConfirm}>{confirmLabel ?? t("dialogConfirm", lang)}</button>
        </div>
      </div>
    </div>
  );
}
