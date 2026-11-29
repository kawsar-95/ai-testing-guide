/**
 * The data behind the AI evals visual (components/visuals/AiEvalsStage.tsx).
 *
 * From the page: an eval run is cases -> the AI feature -> a grader per case -> a pass rate
 * (the page's example is 46 of 50 = 92%) -> a gate (the page's example gate is 90%).
 * The slider moves the gate's threshold; the same pass rate passes one gate and fails another.
 *
 * Example numbers (not on the page): the three reruns (46, 44 and 48 passes of 50) and the
 * weak grader that lets 3 bad outputs through. The captions say "example numbers".
 */

export const CASES = 50;
/** The page's example: 46 of 50 cases pass. */
export const PASSES = 46;
export const THRESHOLD_DEFAULT = 90;
export const THRESHOLD_MIN = 80;
export const THRESHOLD_MAX = 100;

/** Example numbers: passes of three reruns of the same 50 cases (output varies). */
export const RERUN_PASSES: readonly number[] = [46, 44, 48];
/** Example number: bad outputs that a weak (unchecked) grader marks as a pass. */
export const WEAK_EXTRA = 3;

/** The cases that fail in the first run (their position in the grid of 50). */
export const FAIL_AT: readonly number[] = [6, 17, 29, 41];

export function clampThreshold(n: number): number {
  if (!Number.isFinite(n)) return THRESHOLD_DEFAULT;
  return Math.max(THRESHOLD_MIN, Math.min(THRESHOLD_MAX, Math.round(n)));
}

/** Pass rate in percent: passes / cases. */
export function passRate(passes: number, cases: number = CASES): number {
  return Math.round((passes / cases) * 100);
}

/** The gate: the build goes on only if the pass rate is at or above the threshold. */
export function gateOk(rate: number, threshold: number): boolean {
  return rate >= threshold;
}

/** The highest threshold that the 46 of 50 still passes. */
export const FLIP_AT = passRate(PASSES);

export function rerunRates(): readonly number[] {
  return RERUN_PASSES.map((p) => passRate(p));
}

export function rerunsPassing(threshold: number): number {
  return rerunRates().filter((r) => gateOk(r, threshold)).length;
}

/** Passes counted by the grader at a step (steps 0 to 7). */
export function passesAt(step: number): number {
  if (step < 2) return 0;
  return step >= 7 ? PASSES + WEAK_EXTRA : PASSES;
}

/** The pass rate shown at a step, or null before the count (step 3). */
export function rateAt(step: number): number | null {
  if (step < 3) return null;
  return passRate(passesAt(step));
}

/** The gate result at a step, or null before the gate acts (step 4). */
export function gateAt(step: number, threshold: number): boolean | null {
  const rate = rateAt(step);
  if (step < 4 || rate === null) return null;
  return gateOk(rate, threshold);
}

export type Cell = "empty" | "output" | "pass" | "fail" | "weak";

/** The state of the 50 cells at a step: case file, outputs, graded, graded by a weak grader. */
export function cellsAt(step: number): readonly Cell[] {
  return Array.from({ length: CASES }, (_, i) => {
    const bad = FAIL_AT.includes(i);
    if (step < 1) return "empty";
    if (step < 2) return "output";
    if (step >= 7 && bad && FAIL_AT.indexOf(i) < WEAK_EXTRA) return "weak";
    return bad ? "fail" : "pass";
  });
}
