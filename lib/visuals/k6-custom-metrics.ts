/**
 * The data behind the k6 custom metrics visual (components/visuals/K6CustomMetricsStage.tsx).
 *
 * The page names four custom metric types and what each reports: Counter adds up the values,
 * Gauge keeps the latest value, Rate gives the share of non-zero values (0.00 to 1.00) and
 * Trend gives min, max, average, median and percentiles. The page's script has one threshold
 * for each: count==0, value>0, rate<0.01 and p(95)<1000. A failed request is a status >= 400.
 *
 * EXAMPLE NUMBERS (not on the page, made up for the visual): the 100 requests, the waiting
 * times below (300 to 498 ms) and the slider range (0 to 10 failures). The body size 2847 is the
 * value in the page's sample summary. The chips and the stage take every number from here.
 */

export type MetricId = "counter" | "gauge" | "rate" | "trend";

export const METRIC_IDS: readonly MetricId[] = ["counter", "gauge", "rate", "trend"];

/** Example: how many requests arrive. */
export const TOTAL = 100;
/** Example: the slider goes from 0 to 10 failed requests (0% to 10%). */
export const MAX_FAILED = 10;
/** The body size of the page's sample summary, in bytes (the Gauge keeps it). */
export const BODY_BYTES = 2847;

/** The thresholds of the page's script, as text. */
export const THRESHOLD_TEXT: Readonly<Record<MetricId, string>> = {
  counter: "count==0",
  gauge: "value>0",
  rate: "rate<0.01",
  trend: "p(95)<1000",
};
export const RATE_LIMIT = 0.01;
export const P95_LIMIT_MS = 1000;

/** The step (0-based) of the visual at which each metric is explained. */
export const INTRO_STEP: Readonly<Record<MetricId, number>> = { counter: 2, gauge: 3, rate: 4, trend: 5 };
/** From this step on the thresholds and lamps are drawn. */
export const THRESHOLD_STEP = 6;
/** From this step on the test result is drawn. */
export const VERDICT_STEP = 7;

/** Example waiting times in ms, one for each request: 300 to 498, all different. */
export const WAIT_MS: readonly number[] = Array.from({ length: TOTAL }, (_, i) => 300 + ((i * 37) % 100) * 2);

/** Keep a slider value in range: a whole number from 0 to MAX_FAILED. Anything else is 0. */
export function clampFailed(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return 0;
  return Math.max(0, Math.min(MAX_FAILED, Math.round(live)));
}

/** The positions (0 to 99) of the failed requests in the stream, spread out evenly. */
export function failedIndices(failed: number): readonly number[] {
  const k = clampFailed(failed);
  return Array.from({ length: k }, (_, j) => Math.floor((j * TOTAL) / k + TOTAL / (2 * k)));
}

/** Counter: it adds 1 for each failed request, so its count is the number of failures. */
export function counterCount(failed: number): number {
  return clampFailed(failed);
}

/** Gauge: the latest value. */
export function gaugeValue(): number {
  return BODY_BYTES;
}

/** Rate: the share of non-zero values, 0.00 to 1.00. */
export function rateValue(failed: number): number {
  return clampFailed(failed) / TOTAL;
}

export function rateText(failed: number): string {
  return rateValue(failed).toFixed(2);
}

/** Trend: a percentile by the nearest-rank rule (p between 0 and 100). */
export function percentile(values: readonly number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.max(1, Math.ceil((p / 100) * sorted.length));
  return sorted[rank - 1] ?? 0;
}

export function trendP95(): number {
  return percentile(WAIT_MS, 95);
}

/** Does the threshold of each metric pass at this many failed requests? */
export function thresholdPass(failed: number): Readonly<Record<MetricId, boolean>> {
  return {
    counter: counterCount(failed) === 0,
    gauge: gaugeValue() > 0,
    rate: rateValue(failed) < RATE_LIMIT,
    trend: trendP95() < P95_LIMIT_MS,
  };
}

export function failedThresholds(failed: number): number {
  return METRIC_IDS.filter((id) => !thresholdPass(failed)[id]).length;
}

/** If one threshold fails, the test fails. */
export function testPasses(failed: number): boolean {
  return failedThresholds(failed) === 0;
}

/** Has the visual explained this metric yet at this step? */
export function introduced(step: number, id: MetricId): boolean {
  return step >= INTRO_STEP[id];
}
