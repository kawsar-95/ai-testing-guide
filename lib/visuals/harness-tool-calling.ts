/**
 * The data behind the tool calling visual (components/visuals/HarnessToolCallingStage.tsx).
 *
 * From the page: a tool definition has three fields (name, description, input_schema). The model
 * answers with stop_reason "tool_use" and a tool_use block with an id (toolu_01A) and an input
 * (order_id A-1001). The harness validates the input, runs the tool, and sends a tool_result whose
 * tool_use_id is that id. If the tool fails, is_error is true and the model can call again or tell
 * the user. The page says to limit the retries but gives no number.
 *
 * EXAMPLE NUMBERS (not on the page): the retry cap of 3, the retry count of 1 at step 6 and the
 * "500 error" text of the failure. The page only names "a timeout or a 500".
 */

export const TOOL_NAME = "get_order";
export const TOOL_FIELDS = ["name", "description", "input_schema"] as const;
export const TOOL_USE_ID = "toolu_01A";
export const ORDER_ID = "A-1001";
/** Example number: the most retries the loop allows. */
export const RETRY_CAP = 3;

export type LinkState = "idle" | "request" | "response";
export type Flow = "fwd" | "rev" | null;

/** The tool_result block the harness sends back. */
export function toolResult(ok: boolean): { tool_use_id: string; content: string; is_error: boolean } {
  return { tool_use_id: TOOL_USE_ID, content: ok ? "delivered" : "500 error", is_error: !ok };
}

/** Does the result answer the request? The ids are the same string. */
export function idMatches(): boolean {
  return toolResult(true).tool_use_id === TOOL_USE_ID;
}

/** Retries used so far (example numbers): the failure calls again at step 6 and hits the cap at step 7. */
export function retriesAt(step: number, ok: boolean): number {
  if (ok || step < 6) return 0;
  return step === 6 ? 1 : RETRY_CAP;
}

/** The id check shows at the end of step 5, when the result is back. */
export function idChecked(step: number): boolean {
  return step >= 5;
}

/** State of the link model-harness (1) and harness-tool (2). */
export function linkState(link: 1 | 2, step: number, ok: boolean): LinkState {
  if (link === 1) {
    if (step < 2) return "idle";
    if (step <= 4) return "request";
    if (step === 6 && !ok) return "request";
    return "response";
  }
  if (step < 4) return "idle";
  return step === 4 ? "request" : "response";
}

/** Which way a dot travels on a link at a step. */
export function flowOf(link: 1 | 2, step: number, ok: boolean): Flow {
  if (link === 1) {
    if (step === 2) return "fwd";
    if (step === 5) return "rev";
    if (step === 6 && !ok) return "fwd";
    return null;
  }
  if (step === 4) return "fwd";
  if (step === 5) return "rev";
  return null;
}

/** What the model says at the end, per case. The page's example reply is "Your order was delivered." */
export function reply(step: number, ok: boolean): string | null {
  if (step < 6) return null;
  if (ok) return "Your order was delivered.";
  return step === 6 ? "calls get_order again" : "tells the user it failed";
}

/** Result text shown with the tool_result (step 5 and later). */
export function resultText(ok: boolean): string {
  return ok ? "content: delivered" : "is_error: true";
}
