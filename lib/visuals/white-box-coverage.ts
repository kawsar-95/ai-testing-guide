/**
 * Rules of the white-box coverage visual. Pure data, no JSX.
 * All numbers come from the page "White-Box Techniques" (Statement Coverage):
 *   statement coverage = executed statements / executable statements x 100 %
 *   findSqrt: 3 statements; test 1 (-36) runs 2, test 2 (5) runs 2, together 3 (67 %, 67 %, 100 %).
 *   Voter check: 8 statements; tests 18, 101, 10, -1 reach 8 of 8; with age 18 alone: 4 of 8 (50 %).
 *   division: 1 statement; one test reaches 100 %, but the bug (y = 0) stays hidden.
 * No number is invented. The coverage after 2 and 3 voter tests (6 and 7 of 8) is computed
 * from the statements each test runs, as on the page.
 */

export type ProgramId = "findSqrt" | "voter" | "division";

export type Statement = { code: string; depth: number };
export type TestCase = { label: string; runs: readonly number[] };
export type Program = {
  id: ProgramId;
  header: { en: string; bn: string };
  statements: readonly Statement[];
  /** The tests in the order they are run. `runs` are the statement indexes that one test executes. */
  tests: readonly TestCase[];
};

export const PROGRAMS: Record<ProgramId, Program> = {
  findSqrt: {
    id: "findSqrt",
    header: { en: "findSqrt(number)", bn: "findSqrt(number)" },
    statements: [
      { code: "if (number > 0)", depth: 0 },
      { code: "return Math.sqrt(number)", depth: 1 },
      { code: "return -1", depth: 0 },
    ],
    tests: [
      { label: "number -36", runs: [0, 2] },
      { label: "number 5", runs: [0, 1] },
    ],
  },
  voter: {
    id: "voter",
    header: { en: "the voter check", bn: "ভোটার চেক" },
    statements: [
      { code: "let age = 18", depth: 0 },
      { code: "if (age >= 0)", depth: 0 },
      { code: "if (age >= 18 && age <= 100)", depth: 1 },
      { code: 'console.log("Voter")', depth: 2 },
      { code: "else if (age > 100)", depth: 1 },
      { code: 'console.log("You are not allowed…")', depth: 2 },
      { code: 'console.log("Not voter")', depth: 2 },
      { code: 'console.log("Age can not be negative")', depth: 1 },
    ],
    tests: [
      { label: "age 18", runs: [0, 1, 2, 3] },
      { label: "age 101", runs: [0, 1, 2, 4, 5] },
      { label: "age 10", runs: [0, 1, 2, 4, 6] },
      { label: "age -1", runs: [0, 1, 7] },
    ],
  },
  division: {
    id: "division",
    header: { en: "division(x, y)", bn: "division(x, y)" },
    statements: [{ code: "return x / y", depth: 0 }],
    tests: [{ label: "division(6, 3)", runs: [0] }],
  },
};

/** Which code each step shows. */
export const STEP_PROGRAM: readonly ProgramId[] = ["findSqrt", "findSqrt", "findSqrt", "findSqrt", "voter", "voter", "division"];
/** How many tests have run at each step, before the reader moves the slider. */
export const STEP_TESTS: readonly number[] = [0, 1, 1, 2, 1, 4, 1];

export function programFor(step: number): Program {
  const i = Math.min(Math.max(step, 0), STEP_PROGRAM.length - 1);
  return PROGRAMS[STEP_PROGRAM[i]];
}

export function maxTests(step: number): number {
  return programFor(step).tests.length;
}

export function defaultTests(step: number): number {
  const i = Math.min(Math.max(step, 0), STEP_TESTS.length - 1);
  return STEP_TESTS[i];
}

/** What the stage keeps and passes to onLive: the slider value and the step it belongs to. */
export type LiveTests = { step: number; tests: number };

/** The tests run at this step: the slider value if the reader set it at this step, else the step's own number. */
export function testsFor(step: number, live: unknown): number {
  const max = maxTests(step);
  if (live && typeof live === "object") {
    const v = live as Partial<LiveTests>;
    if (v.step === step && typeof v.tests === "number" && Number.isFinite(v.tests)) {
      return Math.min(Math.max(Math.round(v.tests), 0), max);
    }
  }
  return defaultTests(step);
}

/** Sorted statement indexes that the first `n` tests execute. */
export function executed(program: Program, n: number): readonly number[] {
  const set = new Set<number>();
  for (const test of program.tests.slice(0, n)) for (const s of test.runs) set.add(s);
  return [...set].sort((a, b) => a - b);
}

export function executedCount(program: Program, n: number): number {
  return executed(program, n).length;
}

export function executableCount(program: Program): number {
  return program.statements.length;
}

/** statement coverage = executed / executable x 100 %, rounded to a whole percent. */
export function coveragePct(program: Program, n: number): number {
  return Math.round((executedCount(program, n) / executableCount(program)) * 100);
}

export function missedCount(program: Program, n: number): number {
  return executableCount(program) - executedCount(program, n);
}

/** The statements that the n-th test (1-based) runs for the first time. */
export function newlyExecuted(program: Program, n: number): readonly number[] {
  if (n <= 0) return [];
  const before = new Set(executed(program, n - 1));
  return executed(program, n).filter((s) => !before.has(s));
}
