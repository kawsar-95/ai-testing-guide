/**
 * The data behind the Promptfoo first-run visual (components/visuals/PromptfooFirstEvalRunStage.tsx).
 *
 * From the page: for each test case Promptfoo renders the prompt, calls the provider (once for
 * each prompt and provider), asserts, and records. A rule check (contains) is fast, free and
 * exact but brittle; a model-graded check (llm-rubric) handles rewording but costs a model call.
 *
 * EXAMPLE NUMBERS (not on the page): the reworded answer "about a month", the second provider
 * "model-b", the three cases, and every pass or fail cell of the result matrix. The "30 day"
 * tighter check value comes from the page's second config. The chips and the stage take every
 * number from these rules.
 */

export type Kind = "rule" | "model";
export type Cell = "empty" | "pass" | "fail";

export const PROMPTS = 1;
/** Example: the matrix has this many cases and providers from step 6. */
export const MATRIX_CASES = 3;
export const MATRIX_PROVIDERS = 2;
export const LAST_STEP = 7;

export function dims(step: number): { prompts: number; providers: number; tests: number } {
  return step >= 6 ? { prompts: PROMPTS, providers: MATRIX_PROVIDERS, tests: MATRIX_CASES } : { prompts: PROMPTS, providers: 1, tests: 1 };
}

/** Calls = prompts x providers x tests, once the provider has been called (step 2). */
export function answerCalls(step: number): number {
  if (step < 2) return 0;
  const d = dims(step);
  return d.prompts * d.providers * d.tests;
}

/** A model-graded check adds one judge call for each answer it grades. */
export function judgeCalls(step: number, kind: Kind): number {
  return kind === "model" && step >= 3 ? answerCalls(step) : 0;
}

export function modelCalls(step: number, kind: Kind): number {
  return answerCalls(step) + judgeCalls(step, kind);
}

export function assertionName(kind: Kind): string {
  return kind === "rule" ? "contains" : "llm-rubric";
}

/** The value of the rule check. Tightened to "30 day" at the last step (the page's second config). */
export function ruleValue(step: number): string {
  return step >= LAST_STEP ? "30 day" : "30";
}

/** What the provider answers: "30 days" first, then (example) a reworded answer. */
export function answerText(step: number): string | null {
  if (step < 2) return null;
  return step < 4 ? "30 days" : "about a month";
}

/** Example result matrices: rows are cases, columns are providers (sonnet, model-b). */
const RULE_MATRIX: readonly (readonly Cell[])[] = [
  ["pass", "fail"],
  ["pass", "pass"],
  ["fail", "pass"],
];
const RULE_MATRIX_TIGHT: readonly (readonly Cell[])[] = [
  ["pass", "fail"],
  ["pass", "fail"],
  ["fail", "pass"],
];
const MODEL_MATRIX: readonly (readonly Cell[])[] = [
  ["pass", "pass"],
  ["pass", "pass"],
  ["fail", "pass"],
];

/** The result table at a step. Before step 3 nothing has been checked yet. */
export function grid(step: number, kind: Kind): readonly (readonly Cell[])[] {
  if (step < 3) return [["empty"]];
  if (step < 6) return [[kind === "model" || step === 3 ? "pass" : "fail"]];
  if (kind === "model") return MODEL_MATRIX;
  return step >= LAST_STEP ? RULE_MATRIX_TIGHT : RULE_MATRIX;
}

export function totalCells(step: number): number {
  const d = dims(step);
  return d.tests * d.providers;
}

export function passed(step: number, kind: Kind): number {
  return grid(step, kind)
    .flat()
    .filter((c) => c === "pass").length;
}

/** The prompt text does not change at the last step: only the assertion does. */
export function promptUnchanged(step: number): boolean {
  return step >= LAST_STEP;
}
