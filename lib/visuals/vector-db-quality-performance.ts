/**
 * The data behind the vector-database visual (components/visuals/VectorDbQualityPerformanceStage.tsx).
 *
 * The page teaches the direction: with a fixed search width (`ef_search`, `hnsw_ef`) recall can fall as
 * the corpus grows, a wider search normally improves recall but slows queries, and a write can succeed
 * while the index lags, so a query right after the write misses the new document.
 * The page's own illustrative numbers: 95% recall at ten thousand documents, 70% at a million.
 * EXAMPLE NUMBERS (not on the page, not measured): the recall at 100k and at the other `ef_search`
 * values, every latency, and the lag of 800 ms. They are a sample model.
 */

export const CORPORA = [
  { n: 10_000, label: "10k" },
  { n: 100_000, label: "100k" },
  { n: 1_000_000, label: "1M" },
] as const;

/** The `ef_search` values the slider steps through. */
export const EF_LEVELS: readonly number[] = [16, 32, 64, 128, 256];
/** The fixed width of steps 1 to 3: it gives the page's 95% and 70%. */
export const DEFAULT_EF = 64;
export const WIDE_EF = 256;

/** Example recall (percent) for each `ef_search` level, at 10k, 100k and 1M documents. */
const RECALL: Readonly<Record<number, readonly [number, number, number]>> = {
  16: [85, 70, 55],
  32: [91, 80, 64],
  64: [95, 87, 70],
  128: [97, 93, 82],
  256: [99, 97, 91],
};

/** Example latency: a base of 2 ms plus a cost for each candidate, which grows with the corpus. */
export function latencyMs(ef: number, corpusIdx: number): number {
  return Math.round(2 + (ef * (corpusIdx + 1)) / 8);
}

export function nearestEf(value: unknown): number {
  const v = typeof value === "number" && Number.isFinite(value) ? value : DEFAULT_EF;
  return EF_LEVELS.reduce((best, e) => (Math.abs(e - v) < Math.abs(best - v) ? e : best), EF_LEVELS[0] ?? DEFAULT_EF);
}

export function recallPct(ef: number, corpusIdx: number): number {
  const row = RECALL[nearestEf(ef)] ?? RECALL[DEFAULT_EF];
  return row?.[Math.max(0, Math.min(2, corpusIdx))] ?? 0;
}

/** Index of the corpus the lesson is at in a step (0 = 10k, 1 = 100k, 2 = 1M). */
export function corpusIdxFor(step: number): number {
  return Math.max(0, Math.min(2, step));
}

/** How many corpus groups are on the chart at a step. */
export function visibleCorpora(step: number): number {
  return corpusIdxFor(step) + 1;
}

/** The scene: the bar chart (steps 0 to 4) or the write-then-query timeline (steps 5 and 6). */
export function isLagScene(step: number): boolean {
  return step >= 5;
}
export function showWide(step: number): boolean {
  return step >= 3 && step <= 4;
}
export function showLatency(step: number): boolean {
  return step >= 4;
}

/** Example timeline, in ms after the write succeeds. */
export const LAG_MS = 800;
export const QUERY_AT_ONCE_MS = 100;
export const QUERY_AFTER_WAIT_MS = 1000;
export const TIMELINE_MAX_MS = 1000;

/** Step 5 queries at once; step 6 waits. */
export function queryAtMs(step: number): number {
  return step >= 6 ? QUERY_AFTER_WAIT_MS : QUERY_AT_ONCE_MS;
}
/** The new document is found only when the query comes after the index has caught up. */
export function found(step: number): boolean {
  return queryAtMs(step) >= LAG_MS;
}
