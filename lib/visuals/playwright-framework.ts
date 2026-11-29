/**
 * The data behind the Playwright retries visual (components/visuals/PlaywrightFrameworkStage.tsx).
 *
 * From the page: by default a failing test is not retried. With retries on, each test lands in one
 * of three groups: passed (passed on the first run), flaky (failed on the first run, passed on a
 * retry), failed (failed on the first run and on all retries). When a test fails, Playwright
 * discards the worker process and its browser and starts a new one. `trace: 'on-first-retry'`
 * records the first retry only.
 *
 * EXAMPLE NUMBERS (not on the page): the sample test fails on runs 1 and 2 and passes on run 3,
 * and the slider starts at 2 retries (the page's example config is `retries: process.env.CI ? 2 : 0`).
 */

export type Result = "passed" | "flaky" | "failed";

export const MAX_RETRIES = 3;
/** Example: the run on which the sample test first passes (it fails before that). */
export const PASS_ON_RUN = 3;
/** Where the slider starts (example). */
export const DEFAULT_RETRIES = 2;

export function clampRetries(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DEFAULT_RETRIES;
  return Math.max(0, Math.min(MAX_RETRIES, n));
}

/** The most runs the test may use: the first run plus the retries. */
export function runsAllowed(retries: number): number {
  return clampRetries(retries) + 1;
}

/** The runs that happen: the test stops at its first pass or when the retries run out. */
export function runsUsed(retries: number, passOnRun: number = PASS_ON_RUN): number {
  return Math.min(runsAllowed(retries), passOnRun);
}

/** The group the test lands in. */
export function resultFor(retries: number, passOnRun: number = PASS_ON_RUN): Result {
  if (passOnRun <= 1) return "passed";
  return passOnRun <= runsAllowed(retries) ? "flaky" : "failed";
}

/** Step (0 to 6) at which the group is known on the stage. */
export const VERDICT_STEP = 3;

export function verdictVisible(step: number): boolean {
  return step >= VERDICT_STEP;
}

/** How many runs the stage shows at a step: run 1, then retry 1, then all runs that happen. */
export function runsShown(step: number, retries: number): number {
  const used = runsUsed(retries);
  if (step <= 1) return 1;
  if (step === 2) return Math.min(2, used);
  return used;
}

/** Run i (0-based) outcome, if the test gets that far. */
export function runOutcome(i: number): "pass" | "fail" {
  return i + 1 >= PASS_ON_RUN ? "pass" : "fail";
}

/** The first retry records a trace (trace: 'on-first-retry'), so a trace exists only with 1+ retry. */
export function hasTrace(retries: number): boolean {
  return clampRetries(retries) >= 1 && runsUsed(retries) >= 2;
}
