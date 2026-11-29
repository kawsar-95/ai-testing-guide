/**
 * The data behind the TDD visual (components/visuals/FundamentalsLifecyclesStage.tsx).
 *
 * The page says about TDD: test cases guide the coding; the team writes a test, then the code
 * that passes the test, then refactors the tests and the code; the automated tests can be kept
 * to protect the code quality when the code changes later. The toggle "code first" is the
 * contrast: the test is written after the code, so it never fails first and nothing is guided
 * by it. The counts of turns and tests (3 turns at the last step) are example numbers, not
 * from the page.
 */

export type Obj = "test" | "code" | "refactor";
export type Verdict = "none" | "fail" | "pass";

export const LAST_STEP = 6;
/** Example number: the turns done when the last step shows the habit kept. */
export const SAMPLE_TURNS = 3;

function clampStep(step: number): number {
  return Math.max(0, Math.min(step, LAST_STEP));
}

/** The result of the test run at a step. Test first: it fails before the code exists. */
export function verdictAt(step: number, testFirst: boolean): Verdict {
  const s = clampStep(step);
  if (!testFirst) return "pass";
  return (["none", "fail", "fail", "pass", "pass", "fail", "pass"] as const)[s] ?? "pass";
}

/** Whether the code exists at a step. Code first: it is there from the start. */
export function codeExists(step: number, testFirst: boolean): boolean {
  return !testFirst || clampStep(step) >= 2;
}

export function refactorStarted(step: number): boolean {
  return clampStep(step) >= 4;
}

/** The object the step is about. */
export function activeAt(step: number): Obj {
  return (["test", "test", "code", "test", "refactor", "test", "test"] as const)[clampStep(step)] ?? "test";
}

/** Turns of the loop finished (a turn ends after the refactor). */
export function turnsDone(step: number): number {
  const s = clampStep(step);
  return s >= LAST_STEP ? SAMPLE_TURNS : s >= 4 ? 1 : 0;
}

/** Tests written so far. */
export function testsWritten(step: number): number {
  const s = clampStep(step);
  return s >= LAST_STEP ? SAMPLE_TURNS : s >= 5 ? 2 : 1;
}

/** Tests that were seen failing before the code passed them. Code first: none. */
export function seenFailing(step: number, testFirst: boolean): number {
  if (!testFirst) return 0;
  const s = clampStep(step);
  return s >= LAST_STEP ? SAMPLE_TURNS : s >= 5 ? 2 : s >= 1 ? 1 : 0;
}

/** Which link carries the dot at a step: 1 test→code, 2 code→refactor, 3 refactor→test. */
export function dotAt(step: number, testFirst: boolean): { link: 1 | 2 | 3; reverse: boolean } | null {
  const s = clampStep(step);
  if (s === 4) return { link: 2, reverse: false };
  if (s === 5) return { link: 3, reverse: false };
  if (testFirst) return s === 2 ? { link: 1, reverse: false } : s === 3 ? { link: 1, reverse: true } : null;
  return s === 1 || s === 3 ? { link: 1, reverse: true } : null;
}

export type LinkState = "idle" | "request" | "response";

export function linkState(link: 1 | 2 | 3, step: number, testFirst: boolean): LinkState {
  const s = clampStep(step);
  if (link === 1) {
    if (testFirst) return s < 2 ? "idle" : s === 2 ? "request" : "response";
    return s < 1 ? "idle" : "response";
  }
  const from = link === 2 ? 4 : 5;
  return s < from ? "idle" : s >= LAST_STEP ? "response" : "request";
}
