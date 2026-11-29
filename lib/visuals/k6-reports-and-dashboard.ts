/**
 * Rules of the "One run, four ways out" visual (content/k6/reports-and-dashboard.mdx).
 * From the page: the aggregation period (K6_WEB_DASHBOARD_PERIOD) defaults to 10 s, and the HTML
 * report has graphs only if the test lasts MORE than 3 times that period (so > 30 s).
 * The page says the raw --out files have one line per sample and get large.
 * EXAMPLE NUMBERS (not on the page): 5 requests per second, 15 rows per request,
 * 200 bytes per row, and a 2000 byte summary object.
 */

export const OUTPUT_IDS = ["handle", "dashboard", "raw", "export"] as const;
export type OutputId = (typeof OUTPUT_IDS)[number];

/** Default aggregation period, in seconds (page). */
export const PERIOD_S = 10;
/** The report needs a test longer than this many periods (page). */
export const PERIOD_FACTOR = 3;
/** The test must last more than this many seconds for graphs (page: 3 x 10 s). */
export const MIN_SECONDS = PERIOD_S * PERIOD_FACTOR;

/** Example numbers. */
export const REQ_PER_S = 5;
export const ROWS_PER_REQ = 15;
export const BYTES_PER_ROW = 200;
export const SUMMARY_BYTES = 2000;

/** The slider of the stage: run length in seconds. */
export const DURATION_MIN = 10;
export const DURATION_MAX = 120;
export const DURATION_STEP = 10;
export const DEFAULT_DURATION = 60;

/** Keep a live value inside the slider's range; anything else gives the default. */
export function cleanDuration(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_DURATION;
  const stepped = Math.round(live / DURATION_STEP) * DURATION_STEP;
  return Math.min(DURATION_MAX, Math.max(DURATION_MIN, stepped));
}

/** Which outputs are switched on at a step (0-based). */
export function enabled(step: number): Record<OutputId, boolean> {
  return { handle: step >= 1, dashboard: step >= 3, raw: step >= 5, export: step >= 6 };
}

export function outputsOn(step: number): number {
  const on = enabled(step);
  return OUTPUT_IDS.filter((id) => on[id]).length;
}

/** The HTML report has graphs only if the test lasts more than 3 periods. */
export function reportWritten(seconds: number): boolean {
  return seconds > MIN_SECONDS;
}

export function totalRequests(seconds: number): number {
  return seconds * REQ_PER_S;
}

export function rawRows(seconds: number): number {
  return totalRequests(seconds) * ROWS_PER_REQ;
}

export function rawBytes(seconds: number): number {
  return rawRows(seconds) * BYTES_PER_ROW;
}

/** The summary is one object: its size does not depend on the run length. */
export function summaryBytes(): number {
  return SUMMARY_BYTES;
}

export function sizeLabel(bytes: number): string {
  if (bytes >= 1_000_000) return `${Math.round(bytes / 100_000) / 10} MB`;
  return `${Math.max(1, Math.round(bytes / 1000))} KB`;
}

/** Bar length in 0..1 against the largest raw file the slider can make. */
export function barFraction(bytes: number): number {
  return Math.min(1, bytes / rawBytes(DURATION_MAX));
}

/** How many times bigger the raw file is than the summary. */
export function growthRatio(seconds: number): number {
  return Math.round(rawBytes(seconds) / SUMMARY_BYTES);
}
