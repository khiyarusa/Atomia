// Stage 72 — label layout contract (plan §10.1): labels do not overlap each other
// at the default camera and keep a minimum size. Pure 2D solver (pixels).
export interface LabelRequest { id: string; x: number; y: number; w: number; h: number; }
export interface LabelPlacement { id: string; x: number; y: number; w: number; h: number; dx: number; dy: number; }
export interface LayoutBounds { width: number; height: number; padding?: number; }

function overlaps(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }, pad: number): boolean {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 + pad && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + pad;
}

/** Resolve label overlaps deterministically: each label takes the nearest free vertical/horizontal slot. */
export function resolveLabelPlacements(requests: LabelRequest[], bounds: LayoutBounds): LabelPlacement[] {
  const pad = bounds.padding ?? 3;
  const placed: LabelPlacement[] = [];
  const clampX = (x: number, w: number) => Math.max(w / 2 + 2, Math.min(bounds.width - w / 2 - 2, x));
  const clampY = (y: number, h: number) => Math.max(h / 2 + 2, Math.min(bounds.height - h / 2 - 2, y));
  for (const req of requests) {
    const originalX = clampX(req.x, req.w);
    const originalY = clampY(req.y, req.h);
    let x = originalX, y = originalY;
    const stepY = req.h + pad;
    const stepX = Math.max(12, req.w * 0.5 + pad);
    const fits = (cx: number, cy: number) => !placed.some((other) => overlaps({ x: cx, y: cy, w: req.w, h: req.h }, other, pad));
    if (!fits(x, y)) {
      let found = false;
      for (let ring = 1; ring <= 60 && !found; ring++) {
        const candidates: Array<[number, number]> = [];
        for (let k = 1; k <= ring; k++) {
          candidates.push([0, -k * stepY], [0, k * stepY], [k * stepX, 0], [-k * stepX, 0]);
        }
        candidates.push([ring * stepX, -ring * stepY], [-ring * stepX, ring * stepY], [ring * stepX, ring * stepY], [-ring * stepX, -ring * stepY]);
        for (const [dx, dy] of candidates) {
          const cx = originalX + dx, cy = originalY + dy;
          if (cx - req.w / 2 < 0 || cx + req.w / 2 > bounds.width || cy - req.h / 2 < 0 || cy + req.h / 2 > bounds.height) continue;
          if (fits(cx, cy)) { x = cx; y = cy; found = true; break; }
        }
      }
    }
    placed.push({ id: req.id, x, y, w: req.w, h: req.h, dx: x - req.x, dy: y - req.y });
  }
  return placed;
}

export function labelCollisions(placements: Array<{ x: number; y: number; w: number; h: number }>, padding = 1): number {
  let collisions = 0;
  for (let i = 0; i < placements.length; i++) {
    for (let j = i + 1; j < placements.length; j++) if (overlaps(placements[i], placements[j], padding)) collisions++;
  }
  return collisions;
}
