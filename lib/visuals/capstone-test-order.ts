/**
 * The data behind the capstone test order visual (components/visuals/CapstoneTestOrderStage.tsx).
 *
 * The page lists five suites in a running order (Promptfoo eval, DeepEval, Playwright UI,
 * Promptfoo red team, Giskard scan) and says the cheap, fast ones go first, so a broken endpoint
 * fails in seconds and not after ten minutes of red teaming. It gives only rough times
 * ("seconds", "a minute or two", "a minute", "several minutes") and says they are illustrative.
 * EXAMPLE NUMBERS (not on the page): eval 5 s, DeepEval 90 s, Playwright 60 s, red team 300 s,
 * Giskard 300 s. The assumption that only the eval assertions catch the broken endpoint is an
 * example too. The chips and the stage take every number from these rules.
 */

export type SuiteId = "eval" | "deepeval" | "playwright" | "redteam" | "giskard";
export type Layer = "correctness" | "security" | "ui";
export type Mode = "cost" | "slow";

export type Suite = { id: SuiteId; layer: Layer; seconds: number; fast: boolean };

/** The suites in the page's running order ("cost order"). */
export const SUITES: readonly Suite[] = [
  { id: "eval", layer: "correctness", seconds: 5, fast: true },
  { id: "deepeval", layer: "correctness", seconds: 90, fast: true },
  { id: "playwright", layer: "ui", seconds: 60, fast: true },
  { id: "redteam", layer: "security", seconds: 300, fast: false },
  { id: "giskard", layer: "security", seconds: 300, fast: false },
];

/** Example assumption: the broken endpoint gives wrong answers, and only the eval assertions catch it. */
export const CATCHER: SuiteId = "eval";

/** The layers the five suites cover: correctness, security, UI. */
export const LAYERS: readonly Layer[] = ["correctness", "security", "ui"];

export const FIRST_BREAK_STEP = 5;

function suite(id: SuiteId): Suite {
  return SUITES.find((s) => s.id === id) as Suite;
}

/** The run order: cost order as on the page, or the slowest first (a stable sort by time, longest first). */
export function orderFor(mode: Mode): readonly SuiteId[] {
  if (mode === "cost") return SUITES.map((s) => s.id);
  return SUITES.map((s, i) => ({ s, i }))
    .sort((a, b) => b.s.seconds - a.s.seconds || a.i - b.i)
    .map((e) => e.s.id);
}

export function secondsOf(id: SuiteId): number {
  return suite(id).seconds;
}

/** The time of a full run with no failure. */
export function fullRunSeconds(): number {
  return SUITES.reduce((sum, s) => sum + s.seconds, 0);
}

/** How many suites run before the run stops on the broken endpoint (the stop is the first failure). */
export function suitesRun(mode: Mode): number {
  return orderFor(mode).indexOf(CATCHER) + 1;
}

/** The time at which the break is found: the durations up to and including the catching suite. */
export function foundAtSeconds(mode: Mode): number {
  return orderFor(mode)
    .slice(0, suitesRun(mode))
    .reduce((sum, id) => sum + secondsOf(id), 0);
}

/** The time spent on suites that did not catch the break. */
export function wastedSeconds(mode: Mode): number {
  return foundAtSeconds(mode) - secondsOf(CATCHER);
}

/** Does the lesson show the broken endpoint at this step? */
export function isBroken(step: number): boolean {
  return step >= FIRST_BREAK_STEP;
}

/** How many suites have run at a step: all five before the break, up to the stop after it. */
export function runCountAt(step: number, mode: Mode): number {
  return isBroken(step) ? suitesRun(mode) : SUITES.length;
}

export function otherMode(mode: Mode): Mode {
  return mode === "cost" ? "slow" : "cost";
}
