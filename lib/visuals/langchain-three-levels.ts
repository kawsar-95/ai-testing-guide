/**
 * The data behind the LangChain three-levels visual (components/visuals/LangchainThreeLevelsStage.tsx).
 *
 * The page (langchain-testing.mdx) says a chain has three test levels: the step, the chain and the
 * application. A step bug is caught by the step test; a mis-wired step is caught by the chain test,
 * which the step test cannot catch; an argument mix-up at the call site is caught by the
 * application test. A LangSmith trace holds one run per unit of work: the first run whose output
 * is wrong is the culprit.
 *
 * Example numbers (not from the page): the chain has 4 steps (retriever, prompt, model, parser,
 * the page's own list). The page names the runs "retrieve", "render_prompt" and "call_model";
 * the fourth run name "parse" is an example. Which step carries the step bug is an example choice
 * (the prompt step).
 */

export type BugKind = "step" | "wiring" | "app";

export const BUGS: readonly BugKind[] = ["step", "wiring", "app"];

/** The steps of the chain, in order. */
export const CHAIN_STEPS = ["retriever", "prompt", "model", "parser"] as const;

/** The name of the trace run of each step (the fourth name is an example). */
export const RUN_NAMES = ["retrieve", "render_prompt", "call_model", "parse"] as const;

export const LEVELS = 3;

/** The fast suite uses a fake model, so it makes no real model call. */
export const FAST_SUITE_MODEL_CALLS = 0;

/** A trace holds one run for each step. */
export const TRACE_RUNS = CHAIN_STEPS.length;

/** The step that holds the bug when the bug is in a step (example: the prompt). */
export const BUGGY_STEP = 1;

export type Status = "none" | "pass" | "idle" | "fail";

/** Test levels drawn so far at a step of the visual (0 to 3). */
export function levelsBuilt(step: number): number {
  return Math.max(0, Math.min(LEVELS, step));
}

/** The bug is put in at step 4; the tests run again at step 5. */
export function bugInjected(step: number): boolean {
  return step >= 4;
}

export function resultsShown(step: number): boolean {
  return step >= 5;
}

/** Levels (1 to 3) that are red for a bug: step 1-3, wiring 2-3, app 3 only. */
export function failingLevels(bug: BugKind): readonly number[] {
  if (bug === "step") return [1, 2, 3];
  if (bug === "wiring") return [2, 3];
  return [3];
}

/** Indices of the steps whose own step test fails. Only a step bug does this. */
export function failingStepTests(bug: BugKind): readonly number[] {
  return bug === "step" ? [BUGGY_STEP] : [];
}

/** Which trace run is the first with a wrong output, for each bug. */
export function culpritRun(bug: BugKind): number {
  if (bug === "step") return BUGGY_STEP; // render_prompt gives a bad prompt
  if (bug === "wiring") return 2; // call_model gets the raw variables, not the rendered prompt
  return 0; // retrieve already gets its input in the wrong place
}

/** Status of a test level (1 to 3) at a step. */
export function levelStatus(level: number, step: number, bug: BugKind): Status {
  if (level > levelsBuilt(step)) return "none";
  if (step <= 3) return "pass";
  if (!resultsShown(step)) return "idle";
  return failingLevels(bug).includes(level) ? "fail" : "pass";
}

/** Status of the step test of one step (index 0 to 3) at a step of the visual. */
export function stepTestStatus(index: number, step: number, bug: BugKind): Status {
  if (levelsBuilt(step) < 1) return "none";
  if (step <= 3) return "pass";
  if (!resultsShown(step)) return "idle";
  return failingStepTests(bug).includes(index) ? "fail" : "pass";
}

export function levelsFailing(step: number, bug: BugKind): number {
  return resultsShown(step) ? failingLevels(bug).length : 0;
}

export function stepTestsFailing(step: number, bug: BugKind): number {
  return resultsShown(step) ? failingStepTests(bug).length : 0;
}

export function parseBug(live: unknown): BugKind {
  return live === "wiring" || live === "app" || live === "step" ? live : "step";
}
