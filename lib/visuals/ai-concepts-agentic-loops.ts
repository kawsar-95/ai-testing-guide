/**
 * The data behind the agentic-loops visual (components/visuals/AiConceptsAgenticLoopsStage.tsx).
 *
 * From the page: the loop gathers context, acts, verifies, and repeats; it ends when Claude answers
 * with no tool calls; the example task has three turns with tool calls and one final text-only turn;
 * the CI run uses max_turns 30 and max_budget_usd 5.00; a Stop hook runs npm test and can block;
 * stop_hook_active is true while Claude continues because of a stop hook; after 8 stop-hook
 * continuations in a row Claude Code ends the turn.
 * Example numbers (not on the page): the "never pass" case counts one turn for each hook
 * continuation, so it reaches 4 + 8 = 12 turns.
 */

export const MAX_TURNS = 30;
export const MAX_BUDGET_USD = "5.00";
/** After this many stop-hook continuations in a row, Claude Code ends the turn (page). */
export const HOOK_CAP = 8;
/** Turns with tool calls in the page's example (the final text-only turn is one more). */
export const TOOL_TURNS = 3;
/** The failing tests at the start of the page's example. */
export const FAILING_AT_START = 3;
/** The turns of the page's example: 3 with tool calls plus 1 final text-only turn. */
export const TURNS_WHEN_DONE = TOOL_TURNS + 1;

/** Example numbers: one turn for each hook continuation. */
export const TURNS_AT_CAP = TURNS_WHEN_DONE + HOOK_CAP;

const OK_TURNS = [0, 2, 3, 3, 4, 4, 4, 4] as const;
const STUCK_TURNS = [0, 2, 3, 3, 4, 4, 5, TURNS_AT_CAP] as const;

function clampStep(step: number): number {
  return Math.max(0, Math.min(Math.floor(step), 7));
}

/** Turns used at a step. `stuck` means the tests can never pass. */
export function turnsSoFar(step: number, stuck: boolean): number {
  return (stuck ? STUCK_TURNS : OK_TURNS)[clampStep(step)] ?? 0;
}

/** Failing tests at a step, or null before the first test run. */
export function failingTests(step: number, stuck: boolean): number | null {
  const s = clampStep(step);
  if (s < 1) return null;
  if (s < 3) return FAILING_AT_START;
  return stuck ? FAILING_AT_START : 0;
}

/** Stop-hook continuations so far (only when the tests never pass). */
export function hookContinues(step: number, stuck: boolean): number {
  const s = clampStep(step);
  if (!stuck || s < 6) return 0;
  return s === 6 ? 1 : HOOK_CAP;
}

/** True while Claude continues because of a stop hook. */
export function stopHookActive(step: number, stuck: boolean): boolean {
  return stuck && clampStep(step) >= 6;
}

/** True once the stop hook has run (step 5 on). */
export function hookHasRun(step: number): boolean {
  return clampStep(step) >= 5;
}

/** What the stop hook decided at a step: nothing yet, allow, or block. */
export function hookDecision(step: number, stuck: boolean): "none" | "allow" | "block" {
  const s = clampStep(step);
  if (s < 5) return "none";
  if (!stuck) return "allow";
  return s === 5 ? "none" : "block";
}

/** The loop has ended: the tests pass and the hook allowed it, or the hook cap ended the turn. */
export function ended(step: number, stuck: boolean): boolean {
  const s = clampStep(step);
  return stuck ? s >= 7 : s >= 5;
}

/** How the loop ended, once it has. */
export function endReason(step: number, stuck: boolean): "none" | "success" | "hook-cap" {
  if (!ended(step, stuck)) return "none";
  return stuck ? "hook-cap" : "success";
}
