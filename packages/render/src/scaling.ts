// Stage 47 — weak-system optimizations: dynamic resolution scaling and idle frame throttling.
export function nextRenderScale(current: number, frameMs: number, budgetMs: number): number {
  const safeCurrent = Number.isFinite(current) ? Math.max(0.65, Math.min(1, current)) : 1;
  if (!Number.isFinite(frameMs) || !Number.isFinite(budgetMs) || budgetMs <= 0) return safeCurrent;
  if (frameMs > budgetMs * 1.35) return Math.max(0.65, Math.round((safeCurrent - 0.05) * 100) / 100);
  if (frameMs < budgetMs * 0.8) return Math.min(1, Math.round((safeCurrent + 0.02) * 100) / 100);
  return safeCurrent;
}

/** When the user has been idle for a while, render at most every idleFrameMs (default 25 fps). */
export function shouldRenderFrame(now: number, lastRender: number, lastInteraction: number, idleAfterMs = 1800, idleFrameMs = 40): boolean {
  if (!Number.isFinite(now) || !Number.isFinite(lastRender) || !Number.isFinite(lastInteraction)) return true;
  if (now - lastInteraction <= idleAfterMs) return true;
  return now - lastRender >= idleFrameMs;
}
export interface RenderBudgetSample { frames: number; slowBudgetMs: number; }
/** Evaluates every N frames to decide whether dynamic resolution should change (keeps 60fps targets stable). */
export function nextRenderScaleForSample(sample: RenderBudgetSample, frameBudgetMs: number): number {
  if (sample.frames <= 0) return 1;
  return nextRenderScale(1, sample.slowBudgetMs / sample.frames, frameBudgetMs);
}
