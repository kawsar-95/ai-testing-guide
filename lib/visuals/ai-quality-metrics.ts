/**
 * The data behind the AI quality metrics visual (components/visuals/AiQualityMetricsStage.tsx).
 *
 * From the page: hallucination rate = 1 - mean score; latency P95 is the response time 95% of
 * requests beat, and an average hides the slow 5%; cost = input_tokens * input_price +
 * output_tokens * output_price (the page's illustrative prices of 0.003 and 0.015 per 1K tokens).
 *
 * EXAMPLE NUMBERS (not on the page): 20 requests, a fast request of 1 s, a slow request of 8 s,
 * a mean Hallucination score of 0.92, and 1200 input / 300 output tokens. P95 uses the
 * nearest-rank rule: the value at sorted position ceil(0.95 * n). Tools that interpolate
 * (like numpy) give a slightly different number for the same data.
 */

export const REQUESTS = 20;
export const FAST_S = 1;
export const SLOW_S = 8;
export const MAX_SLOW = 4;
/** Which of the 20 bars are slow, in the order the slider adds them. */
export const SLOW_ORDER: readonly number[] = [13, 4, 9, 17];

export const MEAN_SCORE = 0.92;
export const INPUT_TOKENS = 1200;
export const OUTPUT_TOKENS = 300;
export const PRICE_IN_PER_1K = 0.003;
export const PRICE_OUT_PER_1K = 0.015;

function clampSlow(slow: number): number {
  return Math.max(0, Math.min(MAX_SLOW, Math.round(slow)));
}

/** The latency of each of the 20 requests, with `slow` of them slow. */
export function latencies(slow: number): readonly number[] {
  const k = clampSlow(slow);
  const slowSet = new Set(SLOW_ORDER.slice(0, k));
  return Array.from({ length: REQUESTS }, (_, i) => (slowSet.has(i) ? SLOW_S : FAST_S));
}

export function isSlow(slow: number, index: number): boolean {
  return latencies(slow)[index] === SLOW_S;
}

export function average(slow: number): number {
  const all = latencies(slow);
  return Math.round((all.reduce((a, b) => a + b, 0) / all.length) * 100) / 100;
}

/** P95 by the nearest-rank rule: the value at sorted position ceil(0.95 * n). */
export function p95(slow: number): number {
  const sorted = [...latencies(slow)].sort((a, b) => a - b);
  const rank = Math.ceil(0.95 * sorted.length);
  return sorted[rank - 1] ?? FAST_S;
}

export function slowShare(slow: number): string {
  return `${clampSlow(slow)} / ${REQUESTS}`;
}

/** The page's rule: rate = 1 - mean score. */
export function hallucinationRate(mean: number = MEAN_SCORE): number {
  return Math.round((1 - mean) * 100) / 100;
}

export function costUsd(): number {
  const cost = (INPUT_TOKENS / 1000) * PRICE_IN_PER_1K + (OUTPUT_TOKENS / 1000) * PRICE_OUT_PER_1K;
  return Math.round(cost * 10000) / 10000;
}

/** Seconds as text, like "1.35 s". */
export function secs(value: number): string {
  return `${Math.round(value * 100) / 100} s`;
}
