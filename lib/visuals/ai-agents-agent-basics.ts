/**
 * The data behind the "Workflow or agent?" visual (components/visuals/AiAgentsAgentBasicsStage.tsx).
 *
 * The page's example: a tester asks Claude Code to find why the checkout test fails and fix it.
 * As a workflow, a script always runs 3 steps: run the tests, send the error log to the model,
 * print the answer. As an agent, the model picks its steps: Bash, Read, Edit, Bash, then a report
 * with no tool call (4 tool calls, 5 decisions). max_turns has no limit by default.
 *
 * EXAMPLE NUMBERS (not on the page): the "fix fails first" variant, with 7 tool calls and 8
 * decisions, is invented to show the agent adding steps that nobody wrote.
 */

export type Text = { en: string; bn: string };

export type Round = { decide: Text; tool: "Bash" | "Read" | "Edit"; result: Text; pass: boolean };

/** The three fixed steps of the workflow (the page's example). */
export const WORKFLOW_STEPS: readonly Text[] = [
  { en: "run tests", bn: "টেস্ট চালান" },
  { en: "send log", bn: "লগ পাঠান" },
  { en: "print answer", bn: "উত্তর ছাপুন" },
];
export const WORKFLOW_FIXED = WORKFLOW_STEPS.length;

const R_TESTS: Round = { decide: { en: "run tests", bn: "টেস্ট চালানো" }, tool: "Bash", result: { en: "1 failure (checkout)", bn: "1টা failure (checkout)" }, pass: false };
const R_READ: Round = { decide: { en: "read the code", bn: "কোড পড়া" }, tool: "Read", result: { en: "wrong tax rounding", bn: "ভুল tax rounding" }, pass: false };
const R_EDIT: Round = { decide: { en: "fix it", bn: "ঠিক করা" }, tool: "Edit", result: { en: "file changed", bn: "file বদলেছে" }, pass: false };
const R_PASS: Round = { decide: { en: "check the fix", bn: "ফিক্স যাচাই" }, tool: "Bash", result: { en: "all tests pass", bn: "সব টেস্ট pass" }, pass: true };
// Example only: the first fix is not enough, so the model adds steps.
const R_FAIL: Round = { decide: { en: "check the fix", bn: "ফিক্স যাচাই" }, tool: "Bash", result: { en: "still 1 failure", bn: "এখনও 1টা failure" }, pass: false };
const R_READ2: Round = { decide: { en: "read another file", bn: "আরেক file পড়া" }, tool: "Read", result: { en: "second rounding bug", bn: "আরেকটা rounding ভুল" }, pass: false };

/** The tool rounds of the agent. `retry` = the example in which the first fix fails. */
export function roundsFor(retry: boolean): readonly Round[] {
  return retry ? [R_TESTS, R_READ, R_EDIT, R_FAIL, R_READ2, R_EDIT, R_PASS] : [R_TESTS, R_READ, R_EDIT, R_PASS];
}

export const FINAL_DECIDE: Text = { en: "report", bn: "রিপোর্ট" };

export function toolCalls(retry: boolean): number {
  return roundsFor(retry).length;
}

/** Decisions of the model: one for each tool call, then the last one with no tool call. */
export function decisions(retry: boolean): number {
  return toolCalls(retry) + 1;
}

export type View = {
  /** tool calls whose result is back */
  completed: number;
  /** the round on the stage, or null before the agent starts */
  round: Round | null;
  /** has the result of that round come back? */
  resultIn: boolean;
  /** the model has answered with no tool call */
  final: boolean;
  /** the tester pressed Esc */
  stopped: boolean;
  /** the model's next decision, once a result is in */
  next: Text | null;
};

/** What the agent lane shows at a step (0 to 7). */
export function view(step: number, retry: boolean): View {
  const rounds = roundsFor(retry);
  const total = rounds.length;
  const next = (done: number): Text => rounds[done]?.decide ?? FINAL_DECIDE;
  if (step < 3) return { completed: 0, round: null, resultIn: false, final: false, stopped: false, next: null };
  if (step === 3) return { completed: 1, round: rounds[0] ?? null, resultIn: true, final: false, stopped: false, next: next(1) };
  if (step === 4) return { completed: 4, round: rounds[3] ?? null, resultIn: true, final: false, stopped: false, next: next(4) };
  if (step === 5) return { completed: total, round: rounds[total - 1] ?? null, resultIn: true, final: true, stopped: false, next: null };
  if (step === 6) return { completed: 2, round: rounds[2] ?? null, resultIn: false, final: false, stopped: true, next: null };
  return { completed: 4, round: rounds[3] ?? null, resultIn: true, final: false, stopped: false, next: next(4) };
}

/** Workflow steps done at a step: all 3 once the script runs, never more. */
export function workflowDone(step: number): number {
  return step >= 1 ? WORKFLOW_FIXED : 0;
}

export function toolCallsSoFar(step: number, retry: boolean): number {
  return view(step, retry).completed;
}

/** Decisions made so far: a call that Esc cancelled was still decided. */
export function decisionsSoFar(step: number, retry: boolean): number {
  const v = view(step, retry);
  return v.completed + (v.stopped ? 1 : 0) + (v.final ? 1 : 0);
}

/** The page: max_turns has no limit by default. Shown as an infinity sign. */
export const MAX_TURNS_DEFAULT = "∞";
