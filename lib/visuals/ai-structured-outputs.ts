/**
 * The data behind the structured-outputs visual (components/visuals/AiStructuredOutputsStage.tsx).
 *
 * From the page: the schema asks for three required keys (title, severity, steps); a response
 * that stops with stop_reason "max_tokens" is cut off and can be incomplete, so it may not match
 * the schema. The token numbers below are EXAMPLE NUMBERS, not from the page: the long report
 * needs about 900 tokens, and the title and severity end early in the output.
 */

export const REQUIRED_KEYS = ["title", "severity", "steps"] as const;

/** Example: tokens the long report needs to finish its JSON. */
export const NEED_TOKENS = 900;
/** Example: tokens used when the title key is complete. */
export const TITLE_END = 70;
/** Example: tokens used when the severity key is complete. */
export const SEVERITY_END = 100;

export const LIMIT_MIN = 200;
export const LIMIT_MAX = 2000;
export const LIMIT_STEP = 50;
export const DEFAULT_LIMIT = 1000;

export function clampLimit(limit: unknown): number {
  const n = typeof limit === "number" && Number.isFinite(limit) ? limit : DEFAULT_LIMIT;
  return Math.max(LIMIT_MIN, Math.min(LIMIT_MAX, Math.round(n)));
}

/** The response stops at the limit when the report needs more. */
export function truncated(limit: number): boolean {
  return limit < NEED_TOKENS;
}

export function tokensUsed(limit: number): number {
  return Math.min(limit, NEED_TOKENS);
}

export function stopReason(limit: number): "end_turn" | "max_tokens" {
  return truncated(limit) ? "max_tokens" : "end_turn";
}

/** How many of the three required keys are complete in the output. */
export function keysComplete(limit: number): number {
  if (!truncated(limit)) return REQUIRED_KEYS.length;
  if (limit >= SEVERITY_END) return 2;
  return limit >= TITLE_END ? 1 : 0;
}

/** Keys present at a step (0 to 6): none before the model writes its output at step 2. */
export function keysAt(step: number, limit: number): number {
  return step >= 2 ? keysComplete(limit) : 0;
}

/** The parser accepts the output when it is not cut off. */
export function parseOk(step: number, limit: number): boolean {
  return step >= 3 && !truncated(limit);
}

/** A ticket is made after the parser accepts the output. */
export function ticketMade(step: number, limit: number): boolean {
  return parseOk(step, limit);
}

/** Share of the token bar that is filled (0 to 1) on the 0..LIMIT_MAX scale. */
export function barFill(limit: number): number {
  return tokensUsed(limit) / LIMIT_MAX;
}
