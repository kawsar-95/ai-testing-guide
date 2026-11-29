/**
 * The data behind the Playwright loop visual (components/visuals/PlaywrightClaudeLoopStage.tsx).
 *
 * The page names the loop: explore (Playwright MCP), plan (planner, a Markdown plan in specs/),
 * generate (generator, tests under tests/), run, heal (healer). The healer returns a passing test,
 * or skips the test if it believes the functionality is broken. A skipped test can mean a real
 * product bug, so you review the diff and file a bug.
 *
 * EXAMPLE NUMBERS (not on the page): 10 tests, one test whose locator broke (the 3rd test),
 * and, when the reader switches it on, one test that fails because of a product bug (the 8th).
 * The chips and the stage take every number from these rules.
 */

export const TOTAL_TESTS = 10;
/** Example: the index (0-based) of the test whose locator broke. */
export const LOCATOR_INDEX = 2;
/** Example: the index (0-based) of the test that fails because of a product bug. */
export const BUG_INDEX = 7;

export type CellState = "empty" | "pending" | "pass" | "fail" | "patched" | "skipped";

/** The steps of the visual, by name. */
export const STEP = { explore: 0, plan: 1, generate: 2, run: 3, heal: 4, review: 5, rerun: 6 } as const;
export const LAST_STEP = STEP.rerun;

/** How many tests exist at a step: none until the generator has written them. */
export function totalAt(step: number): number {
  return step >= STEP.generate ? TOTAL_TESTS : 0;
}

/** The state of test `i` at a step. `bug` is true when the product has a real bug. */
export function cellState(i: number, step: number, bug: boolean): CellState {
  if (step < STEP.generate) return "empty";
  if (step === STEP.generate) return "pending";
  if (i === LOCATOR_INDEX) {
    if (step === STEP.run) return "fail";
    return step >= STEP.rerun ? "pass" : "patched";
  }
  if (bug && i === BUG_INDEX) return step === STEP.run ? "fail" : "skipped";
  return "pass";
}

export function cells(step: number, bug: boolean): readonly CellState[] {
  return Array.from({ length: TOTAL_TESTS }, (_, i) => cellState(i, step, bug));
}

function count(step: number, bug: boolean, state: CellState): number {
  return cells(step, bug).filter((c) => c === state).length;
}

/** After the run: failures = locator breaks + product bugs. */
export function failuresAfterRun(bug: boolean): number {
  return 1 + (bug ? 1 : 0);
}

export function passing(step: number, bug: boolean): number {
  return count(step, bug, "pass");
}

export function failing(step: number, bug: boolean): number {
  return count(step, bug, "fail");
}

/** Tests the healer skipped because it believes the product is broken. */
export function skipped(step: number, bug: boolean): number {
  return count(step, bug, "skipped");
}

/** Locator breaks healed and shown green by the rerun. */
export function healed(step: number, bug: boolean): number {
  return count(step, bug, "pass") > 0 && step >= STEP.rerun ? 1 : 0;
}

/** Bugs to file: each skipped test must be checked, and filed if the product is broken. */
export function bugsToFile(step: number, bug: boolean): number {
  return step >= STEP.rerun ? skipped(step, bug) : 0;
}

/** Green when no test fails (a skipped test is not a failure, which is why you must look at it). */
export function isGreen(step: number, bug: boolean): boolean {
  return step >= STEP.rerun && failing(step, bug) === 0;
}
