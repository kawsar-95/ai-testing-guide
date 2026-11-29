/**
 * The data behind the "required check" visual (components/visuals/CapstoneCiRequiredCheckStage.tsx).
 *
 * From the page: `npx promptfoo eval` returns exit code 100 when at least one test case fails
 * (or the pass rate is below PROMPTFOO_PASS_RATE_THRESHOLD). GitHub blocks a merge only on
 * required status checks. The fast suite runs on every pull request; the slow suites run on a
 * schedule and do not block.
 * EXAMPLE NUMBERS (not on the page): 20 cases with 1 failing, the fast suite at 2 min.
 * The page only says the slow suites would make a PR wait "ten minutes", so 10 min is its figure.
 */

export const EXIT_FAIL = 100;
export const CASES_TOTAL = 20; // example
export const CASES_FAILED = 1; // example
export const FAST_MIN = 2; // example
export const SLOW_MIN = 10; // from the page's "ten minutes"

export function exitCode(failedCases: number = CASES_FAILED): number {
  return failedCases > 0 ? EXIT_FAIL : 0;
}

/** merge allowed = the run passed, or the check is not required. */
export function mergeAllowed(exit: number, required: boolean): boolean {
  return exit === 0 || !required;
}

export type Scene = {
  fastRan: boolean;
  exit: number | null;
  decided: boolean;
  allowed: boolean | null;
  commented: boolean;
  nightly: boolean;
  advice: boolean;
};

export function sceneFor(step: number, required: boolean): Scene {
  const s = Math.max(0, Math.min(step, 6));
  const exit = s >= 2 ? exitCode() : null;
  const decided = s >= 3;
  return {
    fastRan: s >= 1,
    exit,
    decided,
    allowed: decided ? mergeAllowed(exitCode(), required) : null,
    commented: s >= 4,
    nightly: s >= 5,
    advice: s >= 6,
  };
}
