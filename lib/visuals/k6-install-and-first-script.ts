/**
 * Rules of the "first k6 script" visual. From the page: iterations: 10, one http.get per
 * iteration, sleep(1), so http_reqs = 10. The page says iteration_duration is longer than
 * http_req_duration because the sleep is part of the iteration.
 * EXAMPLE NUMBERS (not on the page, not measured): the request time REQ_MS = 200 ms, and the
 * slider range of the sleep time (0 to 3 s). The page's real run had other numbers.
 */
export const ITERATIONS = 10;
export const REQS_PER_ITERATION = 1;
/** Example request time (http_req_duration) in ms. */
export const REQ_MS = 200;
export const SLEEP_DEFAULT = 1;
export const SLEEP_MIN = 0;
export const SLEEP_MAX = 3;

export const LAST_STEP = 7;
/** Steps where the end-of-test summary card is shown. */
export const SUMMARY_FROM = 5;
export const SUMMARY_TO = 6;

/** Number of http_reqs the script makes: iterations x requests per iteration. */
export function httpReqs(): number {
  return ITERATIONS * REQS_PER_ITERATION;
}

/** iteration_duration in ms: the request plus the sleep. */
export function iterationMs(sleepS: number): number {
  return REQ_MS + Math.round(sleepS * 1000);
}

/** The gap between iteration_duration and http_req_duration: the sleep. */
export function gapMs(sleepS: number): number {
  return iterationMs(sleepS) - REQ_MS;
}

/** Total run time in ms: iterations x (request + sleep). */
export function totalMs(sleepS: number): number {
  return ITERATIONS * iterationMs(sleepS);
}

/** Show a time: "200 ms", "1.2 s", "12 s". */
export function fmtMs(ms: number): string {
  return ms < 1000 ? `${ms} ms` : `${Number((ms / 1000).toFixed(2))} s`;
}

/** The slider value as a safe whole number of seconds. */
export function sleepOf(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : SLEEP_DEFAULT;
  return Math.min(SLEEP_MAX, Math.max(SLEEP_MIN, n));
}

/** How many iterations have started by this step (they light up on the dots). */
export function startedIterations(step: number): number {
  if (step < 2) return 0;
  if (step < 4) return 1;
  return ITERATIONS;
}

/** How many iterations are finished at this step. */
export function doneIterations(step: number): number {
  return step < 4 ? 0 : ITERATIONS;
}

/** How many requests k6 has sent at this step. */
export function reqsSent(step: number): number {
  return startedIterations(step) * REQS_PER_ITERATION;
}

/** True while the end-of-test summary is on the stage. */
export function summaryShown(step: number): boolean {
  return step >= SUMMARY_FROM && step <= SUMMARY_TO;
}
