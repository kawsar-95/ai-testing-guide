/**
 * The data behind the agent loop visual (components/visuals/HarnessAgentLoopStage.tsx).
 *
 * The page says: the harness calls the model, runs the tools the model asks for and gives the
 * results back. The loop ends when the model answers with no tool call, when a limit is hit
 * (`max_turns` counts each turn with tool calls plus one for the final text-only reply), or
 * when a person presses Esc. A limit gives the error subtype `error_max_turns`.
 *
 * EXAMPLE NUMBERS (not on the page): the task needs 5 tool turns, and the tool names below.
 * The chips and the stage take every number from these rules.
 */

/** Example: the task needs this many turns with tool calls. */
export const TOOL_TURNS = 5;
/** Plus one turn for the final text-only reply (the page's rule for max_turns). */
export const TURNS_NEEDED = TOOL_TURNS + 1;
export const MAX_TURNS_MIN = 1;
export const MAX_TURNS_MAX = 8;
/** The slider starts below what the task needs, so the first view shows the limit. */
export const DEFAULT_MAX_TURNS = 3;

/** Example tool names, one for each tool turn. */
export const TOOLS: readonly string[] = ["read_file", "grep", "edit_file", "run_tests", "read_file"];

export type Outcome = "success" | "error_max_turns";
export type CellKind = "tool" | "final" | "open" | "locked";

export const LAST_STEP = 7;

export function clampMax(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DEFAULT_MAX_TURNS;
  return Math.max(MAX_TURNS_MIN, Math.min(MAX_TURNS_MAX, n));
}

/** The loop ends with an answer only if the limit allows all the turns. */
export function outcomeFor(maxTurns: number): Outcome {
  return clampMax(maxTurns) >= TURNS_NEEDED ? "success" : "error_max_turns";
}

/** Turns the run has used at a step (0 to 7), under the limit. */
export function turnsUsed(step: number, maxTurns: number): number {
  const max = clampMax(maxTurns);
  const byStep = [0, 1, 1, 1, TOOL_TURNS, TURNS_NEEDED, TURNS_NEEDED, 2];
  const want = byStep[Math.max(0, Math.min(step, LAST_STEP))] ?? 0;
  return Math.min(want, max);
}

/** The example tool of a turn (1-based); turns past the tool turns have none. */
export function toolFor(turn: number): string {
  return TOOLS[Math.max(1, Math.min(turn, TOOL_TURNS)) - 1] ?? "read_file";
}

/** What one cell of the turn track shows (turn is 1-based). */
export function cellKind(turn: number, step: number, maxTurns: number): CellKind {
  const max = clampMax(maxTurns);
  if (turn <= turnsUsed(step, max)) return turn <= TOOL_TURNS ? "tool" : "final";
  return turn > max ? "locked" : "open";
}

/** True once the loop has ended by itself (an answer or a limit) at this step. */
export function ended(step: number): boolean {
  return step >= 5 && step <= 6;
}

/** What the Result chip shows: nothing yet, the subtype, or the Esc stop. */
export function resultAt(step: number, maxTurns: number): string {
  if (step >= LAST_STEP) return "Esc";
  if (!ended(step)) return "…";
  return outcomeFor(maxTurns);
}
