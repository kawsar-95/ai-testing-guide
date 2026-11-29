/**
 * The data behind the CI/CD gate visual (components/visuals/CicdGateThresholdStage.tsx).
 *
 * From the page: the eval step fails the job when the pass rate is below the threshold (Promptfoo
 * exits with code 100), the cost assertion has a limit of 0.01 per case, and flaky cases move to
 * a scheduled suite that does not block the merge.
 * EXAMPLE NUMBERS (not on the page): a run of 20 cases, of which case 20 is flaky and fails in this
 * run; the 19 stable cases pass; the cost per case is 0.006. The threshold starts at 100%.
 */

export const TOTAL_CASES = 20;
/** The flaky case, 1-based. It fails in this example run. */
export const FLAKY_CASE = 20;
/** The exit code of a failed gate (from the page). */
export const EXIT_FAIL = 100;
export const EXIT_OK = 0;

/** Cost limit per case, from the page's example config. */
export const COST_LIMIT = 0.01;
/** Example: the cost per case of this run. */
export const COST_PER_CASE = 0.006;

export const THRESHOLD_MIN = 70;
export const THRESHOLD_MAX = 100;
export const THRESHOLD_STEP = 5;
export const THRESHOLD_DEFAULT = 100;

export type CaseState = "pass" | "flaky-fail" | "moved";

/** From this step on, the flaky case runs on the schedule instead of in the merge gate. */
export const ISOLATED_FROM = 6;

export function isolated(step: number): boolean {
  return step >= ISOLATED_FROM;
}

/** Make a value from the slider a valid threshold in percent. */
export function clampThreshold(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? value : THRESHOLD_DEFAULT;
  const stepped = Math.round(n / THRESHOLD_STEP) * THRESHOLD_STEP;
  return Math.max(THRESHOLD_MIN, Math.min(THRESHOLD_MAX, stepped));
}

/** The state of each of the 20 cases at a step. */
export function casesAt(step: number): readonly CaseState[] {
  return Array.from({ length: TOTAL_CASES }, (_, i): CaseState => {
    if (i + 1 !== FLAKY_CASE) return "pass";
    return isolated(step) ? "moved" : "flaky-fail";
  });
}

/** Cases that run in the merge gate. */
export function blockingTotal(step: number): number {
  return casesAt(step).filter((c) => c !== "moved").length;
}

export function passedCount(step: number): number {
  return casesAt(step).filter((c) => c === "pass").length;
}

/** Pass rate = passed / total, in percent. */
export function passRatePct(step: number): number {
  return Math.round((passedCount(step) * 100) / blockingTotal(step));
}

/** Exact comparison with whole numbers: pass rate below the threshold fails the gate. */
export function gateExit(step: number, thresholdPct: number): number {
  const t = clampThreshold(thresholdPct);
  return passedCount(step) * 100 >= t * blockingTotal(step) ? EXIT_OK : EXIT_FAIL;
}

export function merges(step: number, thresholdPct: number): boolean {
  return gateExit(step, thresholdPct) === EXIT_OK;
}

export function costOk(): boolean {
  return COST_PER_CASE <= COST_LIMIT;
}

export function money(n: number): string {
  return `$${n.toFixed(3)}`;
}
