/**
 * The data behind the "Building Chatbots" visual (components/visuals/BuildingChatbotsStage.tsx).
 *
 * From the page: the Claude Messages API is stateless, so each request carries the whole history;
 * the history grows with every turn; trim, delete and summarize keep it small; trimming can lose
 * a fact such as an order number; each conversation is stored under its own thread ID.
 * The page gives 2 numbers: "40 turns" and "keep the last 20 messages".
 *
 * EXAMPLE NUMBERS (not on the page, labelled "example numbers" in the captions):
 *   MSG_TOKENS = 200 tokens for one message, WINDOW_TOKENS = 16000, SUMMARY_TOKENS = 300.
 */

export const TOTAL_TURNS = 40;
/** The page's rule: keep the last 20 messages. */
export const KEEP_MESSAGES = 20;
/** Example number: tokens of one message. */
export const MSG_TOKENS = 200;
/** Example number: the size of the context window, in tokens (80 messages). */
export const WINDOW_TOKENS = 16000;
/** Example number: tokens of the summary that replaces the old messages. */
export const SUMMARY_TOKENS = 300;
/** The order number of the page's example. */
export const ORDER = "4471";

/** The turn the stage shows at each step (0 to 7). */
const TURN_AT = [1, 2, 10, 40, 40, 40, 40, 40] as const;
/** Trimming is introduced at this step. Before it the stage sends the full history. */
export const TRIM_FROM_STEP = 4;
/** The summary is introduced at this step. */
export const SUMMARY_FROM_STEP = 5;
/** At this step the summary leaves out the order number. */
export const BAD_SUMMARY_STEP = 7;

export function turnAt(step: number): number {
  return TURN_AT[Math.max(0, Math.min(step, TURN_AT.length - 1))];
}

/** Messages in the full history when turn n is sent: n user messages and n-1 replies. */
export function fullMessages(turn: number): number {
  return 2 * turn - 1;
}

export function trimActive(step: number, trim: boolean): boolean {
  return trim && step >= TRIM_FROM_STEP;
}

export function keptMessages(step: number, trim: boolean): number {
  const full = fullMessages(turnAt(step));
  return trimActive(step, trim) ? Math.min(full, KEEP_MESSAGES) : full;
}

export function hasSummary(step: number, trim: boolean): boolean {
  return trimActive(step, trim) && step >= SUMMARY_FROM_STEP && fullMessages(turnAt(step)) > KEEP_MESSAGES;
}

/** Items in the request: the kept messages, plus the summary if there is one. */
export function itemsSent(step: number, trim: boolean): number {
  return keptMessages(step, trim) + (hasSummary(step, trim) ? 1 : 0);
}

export function tokensSent(step: number, trim: boolean): number {
  return keptMessages(step, trim) * MSG_TOKENS + (hasSummary(step, trim) ? SUMMARY_TOKENS : 0);
}

export function windowPercent(step: number, trim: boolean): number {
  return Math.round((tokensSent(step, trim) / WINDOW_TOKENS) * 100);
}

export type OrderState = "known" | "buried" | "cut" | "summary" | "lost";

/** What happens to the order number from turn 1. */
export function orderState(step: number, trim: boolean): OrderState {
  if (step < 3) return "known";
  if (!trimActive(step, trim)) return "buried";
  if (step === 4) return "cut";
  return step === BAD_SUMMARY_STEP ? "lost" : "summary";
}

/** Does the first message (with the order number) still travel in the request? */
export function firstMessageSent(step: number, trim: boolean): boolean {
  return keptMessages(step, trim) === fullMessages(turnAt(step));
}

/** Which threads the store shows at this step (only from step 6). */
export function threadsShown(step: number): number {
  return step >= 6 ? 2 : 0;
}
