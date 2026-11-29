/**
 * The data behind the AI observability visual (components/visuals/AiObservabilityStage.tsx).
 *
 * From the page's real-life example: one slow request has a root span, one `chat` span and one
 * `execute_tool` span. Users wait about 40 seconds, the tool span takes 35 seconds (the span
 * covers all retries), and the chat span shows gen_ai.usage.input_tokens near 90,000.
 * EXAMPLE NUMBER (not on the page): the chat span takes 5 s, so that 35 s + 5 s = 40 s.
 */

export const TOOL_SECONDS = 35;
/** Example number: the rest of the 40 s that users report. */
export const CHAT_SECONDS = 5;
export const TOTAL_SECONDS = 40;
export const INPUT_TOKENS = 90000;

export type SpanId = "root" | "chat" | "tool";

/** The spans that exist in the trace at a step (0 to 6) of the visual. */
export function spansAt(step: number): readonly SpanId[] {
  if (step <= 0) return ["root"];
  if (step < 3) return ["root", "chat"];
  return ["root", "chat", "tool"];
}

export function spanCount(step: number): number {
  return spansAt(step).length;
}

/** Input tokens recorded on the chat span so far (0 before the attributes are set). */
export function inputTokensAt(step: number): number {
  return step >= 2 ? INPUT_TOKENS : 0;
}

/** Seconds of the tool span so far (0 before the tool call). */
export function toolSecondsAt(step: number): number {
  return step >= 3 ? TOOL_SECONDS : 0;
}

/** The tool span is the slowest span, and the retries sit inside it. */
export function slowestSpan(): SpanId {
  return TOOL_SECONDS > CHAT_SECONDS ? "tool" : "chat";
}

export function formatTokens(n: number): string {
  return n.toLocaleString("en-US");
}
