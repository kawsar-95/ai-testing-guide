/**
 * The data behind the N-tier visual (components/visuals/NTierStage.tsx).
 *
 * The page names three tiers: web, middle, data. In the strict model a request goes through the
 * adjacent tiers one by one. In the relaxed model it can skip a tier, and the cost is more
 * couplings. EXAMPLE NUMBERS (not on the page): one hop between two tiers costs 20 ms. The hops,
 * the times and the couplings are counted from the rules below.
 */

export type TierId = "web" | "middle" | "data";
export type Mode = "strict" | "relaxed";

export const TIER_IDS: readonly TierId[] = ["web", "middle", "data"];

/** Example cost, in ms, of one hop from a tier to the next tier the request calls. */
export const HOP_MS = 20;

/** The tiers one request visits, from the web tier down. Relaxed skips the middle tier. */
export function pathFor(mode: Mode): readonly TierId[] {
  return mode === "strict" ? TIER_IDS : ["web", "data"];
}

/** Hops: the calls between tiers on the way down. */
export function hops(mode: Mode): number {
  return pathFor(mode).length - 1;
}

/** Example latency of the hops, one way down. */
export function latencyMs(mode: Mode): number {
  return hops(mode) * HOP_MS;
}

/**
 * Couplings: the tiers the web tier calls directly. Strict knows only the adjacent tier (1).
 * Relaxed may call the middle tier and the data tier (2), so it depends on both.
 */
export function couplings(mode: Mode): number {
  return mode === "strict" ? 1 : 2;
}

/** How many tiers of the path the request has reached at a step (0 to 6) of the visual. */
export function reachedCount(step: number, mode: Mode): number {
  const byStep = [1, 2, 3, 3, 3, 3, 3];
  return Math.min(byStep[Math.max(0, Math.min(step, 6))] ?? 3, pathFor(mode).length);
}

/** The tiers the request has reached at a step. */
export function visited(step: number, mode: Mode): readonly TierId[] {
  return pathFor(mode).slice(0, reachedCount(step, mode));
}

export function hopsSoFar(step: number, mode: Mode): number {
  return reachedCount(step, mode) - 1;
}
