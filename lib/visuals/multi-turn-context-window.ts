/**
 * The data behind the multi-turn context-window visual
 * (components/visuals/MultiTurnContextWindowStage.tsx).
 *
 * The page says: the request for turn t holds t user messages and t-1 assistant messages;
 * the context window limits how much history fits, so the earliest turns are pushed out and
 * the failure is silent; a scratchpad keeps facts like an order id; a later correction
 * overrides an earlier value (the page's policy example); a new conversation id means an
 * empty history.
 *
 * EXAMPLE NUMBERS (not on the page): a window limit of 1,000 tokens and 80 tokens for
 * each turn, so 12 turns fit. The order ids 1001 and 1002 are the page's own.
 */

/** Example: the window limit, in tokens. */
export const WINDOW_LIMIT = 1000;
/** Example: tokens used by one turn (a user message and its reply). */
export const TOKENS_PER_TURN = 80;
/** How many turns fit in the window (12 with the example numbers). */
export const MAX_TURNS = Math.floor(WINDOW_LIMIT / TOKENS_PER_TURN);
/** The turn on which the user corrects the order number to 1002. */
export const CORRECTION_TURN = 14;
/** The slots drawn on the timeline. */
export const SLOTS = 14;

/** The turn count the conversation has reached at each step (step 6 is a new conversation). */
const TURNS_BY_STEP = [1, 3, 12, 13, 13, 14, 1] as const;

export function turnsAt(step: number): number {
  return TURNS_BY_STEP[Math.max(0, Math.min(step, TURNS_BY_STEP.length - 1))] ?? 1;
}

/** Turns that still fit in the window. */
export function keptTurns(turns: number): number {
  return Math.min(turns, MAX_TURNS);
}

/** The oldest turn still in the window (1-based). */
export function firstTurnInWindow(turns: number): number {
  return turns - keptTurns(turns) + 1;
}

export function tokensInWindow(turns: number): number {
  return keptTurns(turns) * TOKENS_PER_TURN;
}

/** Roles in the request for the newest turn: t user, t-1 assistant (t = turns kept). */
export function roles(turns: number): { user: number; assistant: number } {
  const t = keptTurns(turns);
  return { user: t, assistant: t - 1 };
}

/** True when turn 1 (which holds order 1001) is still inside the window. */
export function firstTurnKept(turns: number): boolean {
  return firstTurnInWindow(turns) === 1;
}

/** The scratchpad exists from step 4 and is emptied by the reset at step 6. */
export function scratchpadActive(step: number, scratch: boolean): boolean {
  return scratch && step >= 4 && step <= 5;
}

export type Answer = "1001" | "1002" | "lost" | "empty";

/** What order id the bot works with at a step. */
export function answerAt(step: number, scratch: boolean): Answer {
  if (step >= 6) return "empty";
  if (step >= 5) return "1002";
  if (firstTurnKept(turnsAt(step)) || scratchpadActive(step, scratch)) return "1001";
  return "lost";
}

/** The value of the "Order id used" chip. */
export function orderIdUsed(step: number, scratch: boolean): string {
  const a = answerAt(step, scratch);
  return a === "1001" || a === "1002" ? a : "—";
}

/** What a turn slot shows: the order id in turn 1, the correction in turn 14, else its number. */
export function slotText(slot: number, step: number): string {
  if (step <= 5 && slot === 1) return "1001";
  if (step === 5 && slot === CORRECTION_TURN) return "1002";
  return `${slot}`;
}
