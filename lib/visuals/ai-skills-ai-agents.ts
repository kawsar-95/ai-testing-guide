/**
 * The data behind the agent-loop visual (components/visuals/AiSkillsAiAgentsStage.tsx).
 *
 * The page says: each full cycle of tool calls and tool results is one turn. The loop ends when
 * Claude answers with no tool call. `max_turns` caps the turns: each turn that calls tools counts,
 * and the final text-only answer needs one more turn. By default there is no cap.
 *
 * EXAMPLE NUMBERS (not on the page): the task needs 4 tool calls, so 5 turns in all, and each
 * turn costs 2 cents. The slider range 1 to 10 is also an example.
 */

/** Example: tool calls the task needs before the answer. */
export const TASK_TOOL_CALLS = 4;
/** Each tool-calling turn counts, and the text-only answer needs one more turn. */
export const TASK_TURNS = TASK_TOOL_CALLS + 1;

export const CAP_MIN = 1;
export const CAP_MAX = 10;
/** The stage starts with a roomy cap (10), so the task can finish. */
export const CAP_DEFAULT = 10;

/** Example price of one turn, in cents. */
export const COST_CENTS_PER_TURN = 2;

export function capFrom(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : CAP_DEFAULT;
  return Math.max(CAP_MIN, Math.min(CAP_MAX, n));
}

/** Turns the task would have used at a step with no cap (steps 0 to 7 of the visual). */
const BASE_TURNS = [0, 1, 1, 1, 4, 5, 5, 5] as const;
const BASE_CALLS = [0, 1, 1, 1, 4, 4, 4, 4] as const;

function at<T extends number>(list: readonly T[], step: number): number {
  return list[Math.max(0, Math.min(step, list.length - 1))] ?? 0;
}

/** True when the cap is lower than the turns the task needs by this step: the loop stops early. */
export function halted(step: number, cap: number): boolean {
  return at(BASE_TURNS, step) > capFrom(cap);
}

export function turnsUsed(step: number, cap: number): number {
  return Math.min(at(BASE_TURNS, step), capFrom(cap));
}

export function toolCallsDone(step: number, cap: number): number {
  return Math.min(at(BASE_CALLS, step), turnsUsed(step, cap));
}

/** True once the model has given its text-only answer. */
export function answered(step: number, cap: number): boolean {
  return step >= 5 && !halted(step, cap);
}

export function spendCents(step: number, cap: number): number {
  return turnsUsed(step, cap) * COST_CENTS_PER_TURN;
}

export function spendLabel(step: number, cap: number): string {
  return `$${(spendCents(step, cap) / 100).toFixed(2)}`;
}

/** Which kind a turn slot (1-based) is at a step: a tool turn, the final answer, or not yet used. */
export function slotKind(turn: number, step: number, cap: number): "tool" | "final" | "empty" {
  if (turn > turnsUsed(step, cap)) return "empty";
  return turn === TASK_TURNS ? "final" : "tool";
}
