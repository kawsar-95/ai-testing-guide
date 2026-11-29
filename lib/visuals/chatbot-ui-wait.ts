/**
 * The data behind the chatbot-ui-wait visual (components/visuals/ChatbotUiWaitStage.tsx).
 *
 * The page says: a fixed sleep (`page.wait_for_timeout(5000)`) is a guess that fails on the slow
 * day and wastes time on the fast one; a web-first assertion retries until the condition holds or
 * the timeout runs out. Its wait_for_answer helper uses timeout=30_000. The page also says the
 * double send is stopped by disabling the button AND guarding the handler on the pending state.
 *
 * From the page: the 5000 ms sleep, the 30 s timeout of the helper, one message after a double Enter.
 * Example numbers (not from the page): the answer time the reader drags (1 to 12 s, start 7 s)
 * and how many lines the sample answers have (5 normal, 12 long).
 */

export const SLEEP_S = 5;
export const WAIT_TIMEOUT_S = 30;
export const MIN_S = 1;
export const MAX_S = 12;
export const DEFAULT_S = 7;
export const NORMAL_LINES = 5;
export const LONG_LINES = 12;

export function clampSeconds(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DEFAULT_S;
  return Math.max(MIN_S, Math.min(MAX_S, n));
}

/** The fixed sleep passes only if the answer is complete when the sleep ends. */
export function sleepPasses(answerS: number): boolean {
  return answerS <= SLEEP_S;
}

/** The condition wait passes if the answer is complete before its timeout. */
export function waitPasses(answerS: number): boolean {
  return answerS <= WAIT_TIMEOUT_S;
}

/** How long the condition wait takes: until the answer is done. */
export function waitTimeS(answerS: number): number {
  return Math.min(answerS, WAIT_TIMEOUT_S);
}

/** Seconds the sleep keeps waiting after the answer is complete. */
export function wastedS(answerS: number): number {
  return Math.max(0, SLEEP_S - answerS);
}

/** The share of the answer on screen when the sleep ends (1 = all of it). */
export function sleepSeesFraction(answerS: number): number {
  return Math.min(1, SLEEP_S / answerS);
}

/** Messages in the transcript after the user presses Enter twice, with or without the guard. */
export function messagesAfterDoubleEnter(guarded: boolean): number {
  return guarded ? 1 : 2;
}

/** Seconds since the send at each step (0 to 6) of the visual. */
export function elapsedAt(step: number, answerS: number): number {
  const s = Math.max(0, Math.min(6, step));
  return [0, 0, answerS / 2, SLEEP_S, answerS, answerS / 2, answerS][s] ?? 0;
}

/** The share of the answer that has arrived at a step (0 to 1). */
export function progressAt(step: number, answerS: number): number {
  return Math.min(1, elapsedAt(step, answerS) / answerS);
}

/** True while a request is in flight: the send button is disabled. */
export function sendLocked(step: number, answerS: number): boolean {
  return step >= 1 && progressAt(step, answerS) < 1;
}

/** Lines of the answer on screen at a step. Step 6 is the long answer. */
export function linesAt(step: number, answerS: number): number {
  const p = progressAt(step, answerS);
  if (p <= 0) return 0;
  const max = step >= 6 ? LONG_LINES : NORMAL_LINES;
  return Math.max(1, Math.round(p * max));
}

/** Messages in the transcript at a step: the guard keeps it at one. */
export function messagesAt(): number {
  return messagesAfterDoubleEnter(true);
}
