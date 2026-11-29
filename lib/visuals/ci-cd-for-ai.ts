/**
 * The data behind the CI/CD for AI visual (components/visuals/CiCdForAiStage.tsx).
 *
 * From the page: the pipeline runs evals before each deployment, graded by code (exact match),
 * with a threshold of 0.90 in the example script (the threshold is the team's choice), and a
 * pinned model ID. Results vary between runs.
 *
 * EXAMPLE NUMBERS (not on the page): 30 cases, the passes a run gets (24 to 30), the run to run
 * noise of 1 case, and a tolerance of 1 case. The page's own eval set is 200 stories.
 */

export const CASES = 30;
export const THRESHOLD_PCT = 90;
/** Passed cases needed to reach the threshold: 27 of 30. */
export const NEED = Math.ceil((CASES * THRESHOLD_PCT) / 100);
/** Example tolerance, in cases. */
export const TOLERANCE = 1;
export const MIN_PASSES = 24;
export const MAX_PASSES = 30;
export const DEFAULT_PASSES = 27;
/** Example noise: the same prompt, three runs, each off by at most 1 case. */
export const RUN_OFFSETS: readonly number[] = [-1, 0, 1];
export const PINNED_MODEL = "claude-opus-5-5";

export function clampPasses(n: number): number {
  if (!Number.isFinite(n)) return DEFAULT_PASSES;
  return Math.max(MIN_PASSES, Math.min(MAX_PASSES, Math.round(n)));
}

/** Pass rate in percent, one decimal: passed / cases. */
export function passRate(passed: number): number {
  return Math.round((passed / CASES) * 1000) / 10;
}

/** The passes the gate needs, with a tolerance in cases. */
export function needed(tolerance: number): number {
  return NEED - tolerance;
}

export function gate(passed: number, tolerance = 0): boolean {
  return passed >= needed(tolerance);
}

/** The passes of each of the three runs. */
export function runPasses(passes: number): readonly number[] {
  return RUN_OFFSETS.map((o) => Math.max(0, Math.min(CASES, passes + o)));
}

export function runsPassing(passes: number, tolerance: number): number {
  return runPasses(passes).filter((p) => gate(p, tolerance)).length;
}

/** The tolerance in force at a step: it is set at the last step (7). */
export function toleranceAt(step: number): number {
  return step >= 7 ? TOLERANCE : 0;
}

const FAIL_ORDER: readonly number[] = [4, 11, 17, 23, 8, 26, 1, 14];

/** Which of the 30 cases fail when `passed` cases pass (a fixed sample order). */
export function failedCells(passed: number): readonly number[] {
  return FAIL_ORDER.slice(0, Math.max(0, CASES - passed));
}
