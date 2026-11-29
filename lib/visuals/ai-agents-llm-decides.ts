/**
 * The data behind the "The LLM Decides" visual (components/visuals/AiAgentsLlmDecidesStage.tsx).
 *
 * The page says: the model reads the context and chooses to answer or to ask for a tool; the
 * stop reason (tool_use, end_turn, max_tokens, refusal) shows which; tool_choice is auto, any,
 * tool or none; any and tool give a 400 error on some new models; the same input can give a
 * different output, so a tester runs a case 20 to 50 times and sets a pass rate.
 *
 * EXAMPLE NUMBERS (not on the page): which of the 50 runs fail, and so the pass counts
 * (46 / 50). The page only says "most runs look the same, but not all".
 */

export type StopReason = "tool_use" | "end_turn" | "max_tokens" | "refusal";
export type ToolChoice = "auto" | "any" | "tool" | "none";

export const STOP_REASONS: readonly StopReason[] = ["tool_use", "end_turn", "max_tokens", "refusal"];

/** The page's number of runs. */
export const TOTAL_RUNS = 50;

/** Example: the 0-based runs that do not pass (the model did not do the expected tool call). */
export const FAILED_RUNS: readonly number[] = [6, 17, 31, 44];

/** First step (0-based) where the 50 runs are on the stage, and where the pass rate shows. */
export const RUNS_STEP = 3;
export const RATE_STEP = 4;

export function clampRuns(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : TOTAL_RUNS;
  return Math.max(1, Math.min(TOTAL_RUNS, v));
}

export function runPasses(index: number): boolean {
  return !FAILED_RUNS.includes(index);
}

/** Passing runs among the first `runs` runs. */
export function passes(runs: number): number {
  const n = clampRuns(runs);
  let count = 0;
  for (let i = 0; i < n; i++) if (runPasses(i)) count++;
  return count;
}

/** Pass rate as a whole percent: passes / runs. */
export function passPercent(runs: number): number {
  const n = clampRuns(runs);
  return Math.round((passes(n) / n) * 100);
}

/** The stop reason of the last response at each step, or null when there is no response (step 7: a 400 error). */
export const STOP_BY_STEP: readonly (StopReason | null)[] = [null, "tool_use", "end_turn", "end_turn", "end_turn", "tool_use", "end_turn", null];

/** The tool_choice setting at each step. Step 7 forces a tool with `any`. */
export const CHOICE_BY_STEP: readonly ToolChoice[] = ["auto", "auto", "auto", "auto", "auto", "auto", "auto", "any"];

function at(step: number): number {
  return Math.max(0, Math.min(step, STOP_BY_STEP.length - 1));
}

export function stopReasonAt(step: number): StopReason | null {
  return STOP_BY_STEP[at(step)] ?? null;
}

export function toolChoiceAt(step: number): ToolChoice {
  return CHOICE_BY_STEP[at(step)] ?? "auto";
}

/** Models from the page that return a 400 error for `any` or `tool`. */
export const REJECTING_MODELS: readonly string[] = ["Claude Opus 5.5", "Claude Sonnet 5.5"];

/** Does the forced tool_choice give a 400 error at this step? */
export function gives400(step: number): boolean {
  const c = toolChoiceAt(step);
  return c === "any" || c === "tool";
}
