/**
 * The data behind the tool-calling visual (components/visuals/ToolCallingStage.tsx).
 *
 * The page teaches this round trip: your code sends the request with `tools`; the response has
 * stop_reason "tool_use" and a tool_use block (id, name, input); your code runs the function and
 * sends a tool_result block with the same tool_use_id; the model finishes its answer. Without
 * strict mode the model can send the wrong type; with `strict: true` the input always matches the
 * schema, but strict checks shape only, so your code must still check meaning (access to QA-123).
 * If a tool fails, return is_error: true; limit how many retries your loop allows.
 *
 * EXAMPLE NUMBERS (not on the page): the retry limit LIMIT = 3, the rate of 1 wrong-type call in
 * 10 with strict off, the ids "toolu_01" and "toolu_02", and the wrong value 123 for the key.
 */

export const STEP_COUNT = 8;

export const TOOL_NAME = "jira_get_issue";
export const ISSUE_KEY = "QA-123";
/** Example id of the first tool_use block. */
export const CALL_ID = "toolu_01";
/** Example id of the corrected call after an error. */
export const RETRY_ID = "toolu_02";
/** Example wrong value: a number where the schema wants a string. */
export const WRONG_KEY = "123";

/** Example retry limit of the loop. */
export const LIMIT = 3;
/** Example: wrong-type calls in each 10, with strict off and on. */
export const BAD_PER_10 = { off: 1, on: 0 } as const;

export type StopReason = "tool_use" | "end_turn";

/** Steps: 0 request, 1 tool_use, 2 code runs, 3 tool_result, 4 final answer, 5 break it, 6 strict mode, 7 error and retry. */
export const STEP = { request: 0, toolUse: 1, run: 2, result: 3, answer: 4, breakIt: 5, strict: 6, retry: 7 } as const;

/** The stop_reason of the latest response from the model, or null before the first one. */
export function stopReason(step: number): StopReason | null {
  if (step <= 0) return null;
  return step === STEP.answer ? "end_turn" : "tool_use";
}

/** Does the tool input match the schema? null before the model has sent any call. */
export function schemaValid(step: number, strict: boolean): boolean | null {
  if (step < STEP.toolUse) return null;
  if (step === STEP.breakIt || step === STEP.strict) return strict;
  return true;
}

/** Is the tool_use_id of the result the same as the id of the call? null before the result. */
export function idMatch(step: number): boolean | null {
  return step >= STEP.result ? true : null;
}

/** How many failed tool calls came back as errors so far (the retries used of the loop). */
export function retriesUsed(step: number, strict: boolean): number {
  if (step < STEP.breakIt) return 0;
  const shape = strict ? 0 : 1; // a wrong type fails once with strict off
  if (step === STEP.retry) return shape + 1; // plus "Issue not found"
  return shape;
}

/** The loop stops when the retries reach the limit. */
export function loopStops(retries: number): boolean {
  return retries >= LIMIT;
}

export function badCallsPer10(strict: boolean): number {
  return strict ? BAD_PER_10.on : BAD_PER_10.off;
}

/** What the model sends as the key at a step: "ok" or "wrong-type", null if no call yet. */
export function callInput(step: number, strict: boolean): "ok" | "wrong-type" | null {
  const valid = schemaValid(step, strict);
  if (valid === null) return null;
  return valid ? "ok" : "wrong-type";
}
