/**
 * The data behind the k6 "reading results" visual (components/visuals/K6ReadingResults.tsx).
 *
 * The page's own example: a page gets 100 requests. 92 of them take 65 ms and 8 of them take 3 s.
 * The average is about 300 ms (29 980 ms / 100), the median is 65 ms, and p(95) is 3 s.
 * The slider moves the number of slow requests (0 to 10). Those slider values other than 8 are
 * example numbers, not from the page. Percentiles use the "value that N % of requests are below"
 * reading of the page (nearest rank on the sorted times).
 * The threshold p(95)<200 is the page's own example of a threshold.
 */

export const TOTAL = 100;
/** Time of a fast request, in ms (from the page's example). */
export const FAST_MS = 65;
/** Time of a slow request, in ms (3 s, from the page's example). */
export const SLOW_MS = 3000;
/** The slow requests in the page's example. */
export const DEFAULT_SLOW = 8;
/** The slider range, in slow requests out of 100 (example range). */
export const MIN_SLOW = 0;
export const MAX_SLOW = 10;
/** The page's example threshold: p(95)<200, in ms. */
export const THRESHOLD_MS = 200;

export type Stats = {
  slow: number;
  fast: number;
  avg: number;
  med: number;
  p95: number;
  p99: number;
  max: number;
};

export function clampSlow(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : DEFAULT_SLOW;
  return Math.max(MIN_SLOW, Math.min(MAX_SLOW, v));
}

/** The p-th percentile by nearest rank: the slowest `slow` requests sit at the top ranks. */
function percentile(slow: number, p: number): number {
  const rank = Math.ceil((p / 100) * TOTAL);
  return rank > TOTAL - slow ? SLOW_MS : FAST_MS;
}

export function statsFor(slowCount: number): Stats {
  const slow = clampSlow(slowCount);
  const fast = TOTAL - slow;
  return {
    slow,
    fast,
    avg: Math.round((fast * FAST_MS + slow * SLOW_MS) / TOTAL),
    med: FAST_MS,
    p95: percentile(slow, 95),
    p99: percentile(slow, 99),
    max: slow > 0 ? SLOW_MS : FAST_MS,
  };
}

/** Does the threshold p(95)<200 pass? */
export function thresholdPasses(slowCount: number): boolean {
  return statsFor(slowCount).p95 < THRESHOLD_MS;
}

/** The first slow count (0 to 10) at which p95 jumps to the slow time. */
export function p95JumpsAt(): number {
  for (let n = MIN_SLOW; n <= MAX_SLOW; n++) if (statsFor(n).p95 >= SLOW_MS) return n;
  return MAX_SLOW + 1;
}

/** Which parts of the stage a step shows. */
export function shows(step: number) {
  return {
    average: step >= 1,
    tail: step >= 2,
    p95: step >= 3,
    p99: step >= 4,
    gate: step >= 5,
    order: step >= 6,
  };
}
