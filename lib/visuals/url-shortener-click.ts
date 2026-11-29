/**
 * The data behind the URL shortener click visual (components/visuals/UrlShortenerClickStage.tsx).
 *
 * From the page: about 100 thousand read requests per second, 100 reads for each write, a short
 * code of 7 base62 characters (about 3.5 trillion codes), a stored record of about 2.5 KB, and a
 * click that passes the CDN, the reverse proxy and the cache before it touches the database.
 * The page suggests a time-to-live of one day for the cache.
 *
 * EXAMPLE NUMBERS (not on the page): the hit rate the slider sets (the page gives none; 90% is
 * the start value) and how the answered clicks split between the CDN (50%), the proxy (20%) and
 * the cache (30%). They show the idea: each layer answers some clicks, so fewer reach the database.
 */

export const READS_PER_S = 100_000;
/** The page: 100 reads for each write. */
export const RATIO = { writes: 1, reads: 100 } as const;
export const BASE = 62;
export const CODE_LENGTH = 7;
/** An example code of 7 base62 characters (an example, not from the page). */
export const EXAMPLE_CODE = "aZ3k9Qx";
export const RECORD_KB = 2.5;
/** The page's suggested time-to-live of one day, in seconds. */
export const TTL_SECONDS = 86400;

/** Example hit rate: the share of clicks answered before the database, in percent. */
export const DEFAULT_HIT = 90;
export const MIN_HIT = 0;
export const MAX_HIT = 99;
/** Example split of the answered clicks, in percent. */
export const SHARE = { cdn: 50, proxy: 20, cache: 30 } as const;

export type Layer = "cdn" | "proxy" | "cache" | "db";
export const LAYERS: readonly Layer[] = ["cdn", "proxy", "cache", "db"];

/** How many codes `length` base62 characters give. 62^7 = 3,521,614,606,208. */
export function codeSpace(length: number = CODE_LENGTH): number {
  return BASE ** length;
}

export function clampHit(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DEFAULT_HIT;
  return Math.max(MIN_HIT, Math.min(MAX_HIT, n));
}

export type Flows = {
  hit: number;
  /** Reads that arrive at each layer, and how many that layer answers. */
  cdn: { incoming: number; answers: number };
  proxy: { incoming: number; answers: number };
  cache: { incoming: number; answers: number };
  /** Reads that reach the database. */
  db: number;
};

/** The reads per second at each layer for a hit rate. The answered reads cascade CDN, proxy, cache. */
export function flows(hitInput: unknown): Flows {
  const hit = clampHit(hitInput);
  const answered = (READS_PER_S * hit) / 100;
  const cdnAnswers = (answered * SHARE.cdn) / 100;
  const proxyAnswers = (answered * SHARE.proxy) / 100;
  const cacheAnswers = answered - cdnAnswers - proxyAnswers;
  const proxyIn = READS_PER_S - cdnAnswers;
  const cacheIn = proxyIn - proxyAnswers;
  return {
    hit,
    cdn: { incoming: READS_PER_S, answers: cdnAnswers },
    proxy: { incoming: proxyIn, answers: proxyAnswers },
    cache: { incoming: cacheIn, answers: cacheAnswers },
    db: cacheIn - cacheAnswers,
  };
}

export function dbReads(hit: unknown): number {
  return flows(hit).db;
}

/** The reads per second on each link: laptop to CDN, CDN to proxy, proxy to cache, cache to database. */
export function linkRates(hit: unknown): readonly [number, number, number, number] {
  const f = flows(hit);
  return [f.cdn.incoming, f.proxy.incoming, f.cache.incoming, f.db];
}

/** "100k", "37.3k", "900". */
export function fmtRate(n: number): string {
  return n >= 1000 ? `${n / 1000}k` : `${n}`;
}

/** Layers the click has reached at a step (0 to 7): none, then CDN, then proxy and cache, then the database. */
export function reachedLayers(step: number): number {
  return [0, 0, 1, 1, 3, 4, 4, 4][clampStep(step)] ?? 0;
}
/** Links that show a rate pill at a step. */
export function linksShown(step: number): number {
  return [0, 0, 1, 2, 3, 4, 4, 4][clampStep(step)] ?? 0;
}
/** Links the click has crossed at a step. */
export function activeLinks(step: number): number {
  return [0, 0, 1, 1, 3, 4, 4, 4][clampStep(step)] ?? 0;
}
/** Links that carry a travelling dot at a step. */
export function movingLinks(step: number): readonly number[] {
  return [[], [], [0], [], [1, 2], [3], [0, 1, 2, 3], []][clampStep(step)] ?? [];
}
/** The answer comes back from step 6 on. */
export function returning(step: number): boolean {
  return step >= 6;
}

function clampStep(step: number): number {
  return Math.max(0, Math.min(7, Math.round(step)));
}
