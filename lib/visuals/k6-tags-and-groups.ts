/**
 * The rules of the "k6 tags and groups" visual. Pure data, no JSX.
 *
 * From the page: a run of 72 requests gave one mixed p(95) of 769.76 ms; thresholds
 * 'p(95)<1000'; a tagged request makes a sub-metric such as http_req_duration{endpoint:quotes};
 * the group "List quotes" has the group tag "::List quotes" and its own group_duration metric;
 * the same key twice in thresholds leaves only the last one, p(95)<500.
 *
 * EXAMPLE NUMBERS (not on the page): quotes p95 180 ms and headers p95 770 ms. The page says
 * the output "does not show which endpoint caused" the mixed p(95); we pick headers as the slow one.
 */

export const REQUESTS = 72;
/** The page's mixed p(95), 769.76 ms, rounded. */
export const MIXED_PAGE_MS = 769.76;
export const QUOTES_P95 = 180; // example
export const HEADERS_P95 = 770; // example
export const VUS = 10;

export const LIMIT_LOOSE = 1000;
export const LIMIT_STRICT = 500;

export const TAG_QUOTES = "endpoint:quotes";
export const TAG_HEADERS = "endpoint:headers";
export const KEY_QUOTES = `http_req_duration{${TAG_QUOTES}}`;
export const KEY_HEADERS = `http_req_duration{${TAG_HEADERS}}`;
export const KEY_GROUP = "group_duration{group:::List quotes}";
export const KEY_MIXED = "http_req_duration";
export const GROUP_TAG = "::List quotes";

/**
 * The mixed p95 sits in the tail of the slowest endpoint: the top 5% of 72 requests is
 * about 4 requests, and the slow endpoint has 36. So the mix shows the slow endpoint's number.
 */
export function mixedP95(quotes: number = QUOTES_P95, headers: number = HEADERS_P95): number {
  return Math.max(quotes, headers);
}
export const MIXED_P95 = mixedP95();

export function passes(p95: number, limit: number): boolean {
  return p95 < limit;
}

/** Steps: 0 two endpoints, 1 cannot tell, 2 tags, 3 sub-metrics, 4 thresholds, 5 group, 6 duplicate key. */
export const LAST_STEP = 6;

/** Tags show their effect from step 2 to step 5 (step 6 is a different script without tags). */
export function tagsActive(step: number, on: boolean): boolean {
  return on && step >= 2 && step <= 5;
}

/** Metric lines: the mix, plus one line for each tag value (the page keeps the mixed line). */
export function lineCount(step: number, on: boolean): number {
  return tagsActive(step, on) ? 3 : 1;
}

/** The slow endpoint is known only when a tagged line exists (from step 3: sub-metrics shown). */
export function slowEndpoint(step: number, on: boolean): string | null {
  return tagsActive(step, on) && step >= 3 ? (HEADERS_P95 >= QUOTES_P95 ? "headers" : "quotes") : null;
}

/** The keys written in `thresholds` at a step. */
export function thresholdKeys(step: number): readonly string[] {
  if (step <= 3) return [KEY_MIXED];
  if (step === 4) return [KEY_QUOTES, KEY_HEADERS];
  if (step === 5) return [KEY_QUOTES, KEY_HEADERS, KEY_GROUP];
  return [KEY_MIXED, KEY_MIXED]; // the same key twice
}

/** Distinct keys: a second property with the same name replaces the first. */
export function thresholdsActive(step: number): number {
  return new Set(thresholdKeys(step)).size;
}

/** The limit that survives at step 6: the last value wins. */
export function survivingLimit(): number {
  const limits = [LIMIT_LOOSE, LIMIT_STRICT];
  return limits[limits.length - 1];
}
