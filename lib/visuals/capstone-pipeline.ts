/**
 * The data behind the capstone-pipeline visual (components/visuals/CapstonePipelineStage.tsx).
 *
 * From the page: the pre-merge gate fails on Promptfoo exit code 100 or a non-zero pytest exit;
 * the post-deploy half traces every call (Langfuse), scores a sample (Arize Phoenix), alerts when
 * today's cost is more than 2 x the trailing 7-day average, and routes a fraction of traffic
 * (5% in the page's code) to a candidate. The page says the gate sees only the fixed eval set.
 *
 * EXAMPLE NUMBERS (not on the page): 1000 calls, a sample of 50 scored, 6 of those 50 scoring low,
 * a 7-day average cost of 10 and a cost today of 23, and exit code 0 for a passing check.
 */

export const GATE_FAIL_EXIT = 100; // Promptfoo: exit code 100 fails the check (page)
export const CHECKS = 2; // Promptfoo eval and pytest

export const CALLS = 1000; // example
export const SAMPLE = 50; // example
export const LOW_SCORES = 6; // example: scored calls on a question nobody tested

export const AVG7 = 10; // example
export const TODAY = 23; // example
export const COST_FACTOR = 2; // page: today > 2 x trailing 7-day average

export const SHARE_DEFAULT = 5; // page code: random() < 0.05
export const SHARE_MIN = 0;
export const SHARE_MAX = 50;
/** The page's advice: start an A/B split under 10% of traffic. */
export const SAFE_SHARE = 10;

/** Promptfoo passes unless the exit code is 100; pytest passes only on exit 0. */
export function gatePasses(promptfooExit: number, pytestExit: number): boolean {
  return promptfooExit !== GATE_FAIL_EXIT && pytestExit === 0;
}

/** The checks done by a step (0 to 7): Promptfoo at step 1, pytest at step 2. */
export function checksDone(step: number): number {
  return Math.max(0, Math.min(step, CHECKS));
}

/** In this visual both checks pass: the failure is in a question the eval set never had. */
export function gateResult(step: number): "running" | "pass" {
  return checksDone(step) >= CHECKS && gatePasses(0, 0) ? "pass" : "running";
}

export function costAlert(today: number, avg7: number): boolean {
  return today > COST_FACTOR * avg7;
}

export function clampShare(share: unknown): number {
  const n = typeof share === "number" && Number.isFinite(share) ? Math.round(share) : SHARE_DEFAULT;
  return Math.max(SHARE_MIN, Math.min(SHARE_MAX, n));
}

/** candidate_calls = traffic x share. */
export function candidateCalls(share: unknown, calls: number = CALLS): number {
  return Math.round((calls * clampShare(share)) / 100);
}

/** How many times more calls a bad candidate reaches at share a than at share b. */
export function exposureRatio(a: number, b: number): number {
  return a / b;
}

export function tooWide(share: unknown): boolean {
  return clampShare(share) > SAFE_SHARE;
}

/** Which post-deploy parts are on at a step. */
export function liveOn(step: number): { app: boolean; trace: boolean; score: boolean; cost: boolean; ab: boolean } {
  return { app: step >= 3, trace: step >= 4, score: step >= 5, cost: step >= 6, ab: step >= 7 };
}
