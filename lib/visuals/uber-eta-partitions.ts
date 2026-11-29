/**
 * The data behind the "uber-eta-partitions" visual (components/visuals/UberEtaPartitionsStage.tsx).
 *
 * From the page ("How Uber Computes ETA"): the Bay Area has about 500,000 intersections (nodes);
 * Dijkstra's work grows as n log n; with partitions the search visits only the borders, which the
 * article shows with a circle (area pi r^2 without partitions, perimeter 2 pi r with them), and
 * for the Bay Area the work falls from about 500,000 nodes to about 700; one road can take
 * 10 minutes at midnight and 40 at rush hour; one trip needs about 1,000 ETA requests.
 *
 * EXAMPLE NUMBERS (not on the page): the small city drawn on the stage is a disc of grid
 * nodes with radius r (3 to 8 grid steps). The counts of nodes and border nodes are counted from
 * that grid, so they are a toy model of the page's circle. The slider changes r.
 */

export const BAY_AREA_NODES = 500000;
export const BAY_AREA_BORDER = 700;
export const ETA_REQUESTS_PER_TRIP = 1000;
export const QUIET_MIN = 10;
export const RUSH_MIN = 40;

export const R_MIN = 3;
export const R_MAX = 8;
export const R_DEFAULT = 6;

export type Pt = { i: number; j: number };

/** The slider value, kept to a whole number between R_MIN and R_MAX. */
export function clampR(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return R_DEFAULT;
  return Math.max(R_MIN, Math.min(R_MAX, Math.round(live)));
}

export function isInside(i: number, j: number, r: number): boolean {
  return i * i + j * j <= r * r;
}

/** Every grid node inside the disc of radius r. */
export function points(r: number): readonly Pt[] {
  const out: Pt[] = [];
  for (let j = -r; j <= r; j++) {
    for (let i = -r; i <= r; i++) {
      if (isInside(i, j, r)) out.push({ i, j });
    }
  }
  return out;
}

/** A border node has at least one road neighbour outside the disc. */
export function isBorder(i: number, j: number, r: number): boolean {
  return !isInside(i + 1, j, r) || !isInside(i - 1, j, r) || !isInside(i, j + 1, r) || !isInside(i, j - 1, r);
}

export function nodeCount(r: number): number {
  return points(r).length;
}

export function borderCount(r: number): number {
  return points(r).filter((p) => isBorder(p.i, p.j, r)).length;
}

/** Road segments between neighbouring nodes (one line per pair). */
export function edges(r: number): readonly [Pt, Pt][] {
  const out: [Pt, Pt][] = [];
  for (const p of points(r)) {
    if (isInside(p.i + 1, p.j, r)) out.push([p, { i: p.i + 1, j: p.j }]);
    if (isInside(p.i, p.j + 1, r)) out.push([p, { i: p.i, j: p.j + 1 }]);
  }
  return out;
}

/** How many times fewer nodes the search visits with partitions (one decimal). */
export function fewerTimes(r: number): number {
  return Math.round((nodeCount(r) / borderCount(r)) * 10) / 10;
}

/** What the nodes look like at each step. */
export type Mode = "plain" | "all" | "cut" | "inner" | "border";

export function modeAt(step: number): Mode {
  if (step < 2) return "plain";
  if (step < 4) return "all";
  if (step === 4) return "cut";
  if (step === 5) return "inner";
  return "border";
}

/** Nodes the search visits at a step: every node before the cuts are used, the borders after. */
export function visitedAt(step: number, r: number): number {
  if (step < 2) return 0;
  return step >= 6 ? borderCount(r) : nodeCount(r);
}

/** The time to drive the highlighted road: 10 min, and 40 min once rush hour is on (step 7). */
export function edgeMinutes(step: number): number {
  if (step < 1) return 0;
  return step >= 7 ? RUSH_MIN : QUIET_MIN;
}
