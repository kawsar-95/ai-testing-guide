/**
 * The data behind the "k6 in CI" visual (components/visuals/K6InCiStage.tsx).
 *
 * From the page: all thresholds pass -> k6 exits with code 0; a failed threshold -> exit code 99;
 * a failed step fails the job; `if: always()` still uploads the report; the smoke test on a pull
 * request is 1 VU for about 10 seconds; the smoke script's limit is p(95)<800.
 *
 * EXAMPLE NUMBER (not on the page): the measured p(95) of 420 ms. The page gives no measured value.
 */

export const STEP_COUNT = 6;

/** Example number: the p(95) of http_req_duration that the smoke run measured, in ms. */
export const MEASURED_P95_MS = 420;
/** The limit of the page's smoke script: http_req_duration: ['p(95)<800']. */
export const DEFAULT_LIMIT_MS = 800;
/** The slider range for the limit, in ms. 1 is the page's `p(95)<1` that can never pass. */
export const MIN_LIMIT_MS = 1;
export const MAX_LIMIT_MS = 1000;

/** Smoke test on a pull request (the page's advice). */
export const SMOKE_VUS = 1;
export const SMOKE_SECONDS = 10;

export const EXIT_OK = 0;
export const EXIT_THRESHOLD_FAILED = 99;

/** The slider value, clamped to a whole number in range. */
export function clampLimit(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DEFAULT_LIMIT_MS;
  return Math.max(MIN_LIMIT_MS, Math.min(MAX_LIMIT_MS, n));
}

/** The threshold `p(95)<limit` passes when the measured value is below the limit. */
export function passes(limit: number): boolean {
  return MEASURED_P95_MS < clampLimit(limit);
}

export function exitCode(limit: number): number {
  return passes(limit) ? EXIT_OK : EXIT_THRESHOLD_FAILED;
}

export type Status = "pending" | "pass" | "fail";

/** The build status at a step (0 to 5). It is judged at step 3 (exit code) and set at step 4. */
export function buildStatus(step: number, limit: number): Status {
  if (step < 4) return "pending";
  return passes(limit) ? "pass" : "fail";
}

/** The exit code is known from step 3 on. */
export function exitCodeAt(step: number, limit: number): number | null {
  return step >= 3 ? exitCode(limit) : null;
}

/** k6 is installed from step 1, runs at step 2. */
export function k6Installed(step: number): boolean {
  return step >= 1;
}

/** `if: always()` uploads the report in both outcomes, from step 5 on. */
export function reportKept(step: number): boolean {
  return step >= 5;
}
