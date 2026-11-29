/**
 * Rules of the "choosing the next URL" visual (URL frontier, page: google-search.mdx).
 *
 * On the page: 200 million sites x 50 pages = 10 billion pages; front queues by priority; the
 * selector picks more often from high-priority queues; one back queue per host; a heap of
 * next-visit times; the crawler takes the earliest host; HTTP 429 makes it crawl slower.
 *
 * EXAMPLE NUMBERS (not on the page): 3 hosts, the 5 s default delay, the 1-30 s slider range,
 * the 6 : 3 : 1 selector weights, the 5 / 3 / 2 queue sizes, and "delay x2 after a 429".
 */

export const SITES = 200_000_000;
export const PAGES_PER_SITE = 50;
/** 200 million sites x 50 pages = 10 billion pages (the page's estimate). */
export const PAGES_TARGET = SITES * PAGES_PER_SITE;

export const HOST_NAMES = ["a.com", "b.org", "c.net"] as const;
/** Example: three hosts waiting in the back queues. */
export const HOSTS = HOST_NAMES.length;

export const DELAY_MIN = 1;
export const DELAY_MAX = 30;
export const DELAY_DEFAULT = 5;
/** Example: after an HTTP 429 the host's delay doubles. */
export const BACKOFF = 2;

export type Priority = "high" | "med" | "low";
export const PRIORITIES: readonly Priority[] = ["high", "med", "low"];
/** Example: how many waiting URLs each front queue holds. */
export const QUEUE_SIZES: Record<Priority, number> = { high: 5, med: 3, low: 2 };
/** Example: out of 10 picks, the selector takes 6 from high, 3 from med, 1 from low. */
export const SELECT_WEIGHTS: Record<Priority, number> = { high: 6, med: 3, low: 1 };

export const LAST_STEP = 7;
export const FIRST_STEP_WITH_HOSTS = 3;
export const STEP_429 = 6;
export const STEP_WAIT = 7;

export function clampDelay(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DELAY_DEFAULT;
  return Math.min(DELAY_MAX, Math.max(DELAY_MIN, n));
}

/** The delay each host must wait between two visits. Host a.com doubles after its 429. */
export function hostDelays(step: number, delay: number): readonly number[] {
  const d = clampDelay(delay);
  return HOST_NAMES.map((_, i) => (i === 0 && step >= STEP_WAIT ? d * BACKOFF : d));
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Seconds until each host may be visited again. Before the first crawl they are evenly spread. */
export function nextIn(step: number, delay: number): readonly number[] {
  const d = clampDelay(delay);
  const spread = HOST_NAMES.map((_, i) => round1((d * i) / HOSTS));
  if (step < 5) return spread;
  const a = step >= STEP_WAIT ? d * BACKOFF : d;
  return [a, spread[1] ?? 0, spread[2] ?? 0];
}

/** Which host the heap puts on top at this step (index into HOST_NAMES). */
export function heapTop(step: number): number {
  return step >= STEP_WAIT ? 1 : 0;
}

/** Pages per second: each host gives 1 / its delay, and the crawler adds them up. */
export function crawlRate(step: number, delay: number): number {
  return round2(hostDelays(step, delay).reduce((sum, d) => sum + 1 / d, 0));
}

/** With one host alone the crawler idles between visits: 1 / delay. */
export function singleRate(delay: number): number {
  return round2(1 / clampDelay(delay));
}

export function fmtSeconds(n: number): string {
  return `${round1(n)} s`;
}

export function fmtRate(n: number): string {
  return `${n} /s`;
}
