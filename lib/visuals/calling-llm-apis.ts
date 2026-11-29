/**
 * The data behind the "Calling LLM APIs" visual (components/visuals/CallingLlmApisStage.tsx).
 *
 * From the page: the request body has model, max_tokens and messages; the response has content,
 * stop_reason and usage (input_tokens, output_tokens); "stream": true sends the answer in parts.
 * max_tokens 1024 is the value in the page's basic request.
 *
 * EXAMPLE NUMBERS (not on the page, not measured): 25 input tokens, a 200-token answer,
 * 50 tokens per second, 400 ms before the model starts, and max_tokens 60 for the "break it" steps.
 */

/** Example: tokens in the request. */
export const INPUT_TOKENS = 25;
/** Example: tokens in the full answer. */
export const ANSWER_TOKENS = 200;
/** Example: how fast the model writes. */
export const SPEED_TOKENS_PER_S = 50;
/** Example: time from the request to the first token. */
export const START_MS = 400;
/** The max_tokens of the page's basic request. */
export const MAX_TOKENS = 1024;
/** Example: a max_tokens that is too low for the answer. */
export const LOW_MAX_TOKENS = 60;
/** One tick on the time bar is this many tokens. */
export const TICK_TOKENS = 10;

/** The steps 6 and 7 of the visual use the low max_tokens. */
export function isBroken(step: number): boolean {
  return step >= 6;
}

export function maxTokens(step: number): number {
  return isBroken(step) ? LOW_MAX_TOKENS : MAX_TOKENS;
}

/** The model stops at the end of the answer or at max_tokens, whichever comes first. */
export function outputTokens(step: number): number {
  return Math.min(ANSWER_TOKENS, maxTokens(step));
}

export function stopReason(step: number): "end_turn" | "max_tokens" {
  return ANSWER_TOKENS > maxTokens(step) ? "max_tokens" : "end_turn";
}

/** Total time: the start, then the tokens at the model speed. The same with or without streaming. */
export function totalMs(step: number): number {
  return START_MS + (outputTokens(step) / SPEED_TOKENS_PER_S) * 1000;
}

/** When the user can first read text: the first token if streaming, the end if not. */
export function firstTextMs(stream: boolean, step: number): number {
  return stream ? START_MS + 1000 / SPEED_TOKENS_PER_S : totalMs(step);
}

/** The time bar always covers the full answer, so a cut answer shows as a shorter bar. */
export const FULL_MS = START_MS + (ANSWER_TOKENS / SPEED_TOKENS_PER_S) * 1000;

export function barFraction(ms: number): number {
  return Math.min(1, Math.max(0, ms / FULL_MS));
}

/** The times (ms) of the ticks, one for each TICK_TOKENS tokens. */
export function tickTimes(step: number): readonly number[] {
  const out: number[] = [];
  for (let t = TICK_TOKENS; t <= outputTokens(step); t += TICK_TOKENS) {
    out.push(START_MS + (t / SPEED_TOKENS_PER_S) * 1000);
  }
  return out;
}

/** The response is on the stage from step 2 on; the request goes out at step 1. */
export function hasResponse(step: number): boolean {
  return step >= 2;
}
