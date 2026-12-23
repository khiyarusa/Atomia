import { useEffect, useState } from "react";

declare const __BUILD_ID__: string;

/**
 * Real update detection for the web build: vite emits `/version.json` with the build id;
 * when a newer deployment replaces it, the next check shows a reload banner.
 */
export function useUpdateAvailable(): boolean {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (typeof fetch !== "function" || typeof window === "undefined") return;
    if (typeof __BUILD_ID__ === "undefined" || __BUILD_ID__ === "dev") return;
    let cancelled = false;
    async function check() {
      try {
        const response = await fetch("version.json", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json() as { buildId?: string };
        if (!cancelled && typeof data.buildId === "string" && data.buildId !== __BUILD_ID__) setAvailable(true);
      } catch { /* offline or desktop — silently ignore */ }
    }
    void check();
    const timer = window.setInterval(() => void check(), 120000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, []);
  return available;
}
