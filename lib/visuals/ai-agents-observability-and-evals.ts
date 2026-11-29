/**
 * The data behind the observability-and-evals visual (components/visuals/AiAgentsObservabilityAndEvalsStage.tsx).
 *
 * From the page: the slow trace (invoke_agent 9.8 s, chat 1.2 s, execute_tool lookup_order 7.9 s,
 * chat 0.7 s), 30 tasks from real tickets, 5 trials each, pass@5 and pass^5, and a code-based
 * grader that failed a correct answer in 4 tasks.
 * EXAMPLE numbers (not on the page): the per-try success p = 0.8, which of the 5 tries of one task
 * fail, and which 4 task cells are the wrongly graded ones.
 */

export type SpanId = "agent" | "chat1" | "tool" | "chat2";

export type Span = { id: SpanId; name: string; start: number; dur: number };

/** The spans of the page's slow trace, in seconds. */
export const SPANS: readonly Span[] = [
  { id: "agent", name: "invoke_agent", start: 0, dur: 9.8 },
  { id: "chat1", name: "chat", start: 0, dur: 1.2 },
  { id: "tool", name: "lookup_order", start: 1.2, dur: 7.9 },
  { id: "chat2", name: "chat", start: 9.1, dur: 0.7 },
];

export const TRACE_SECONDS = 9.8;
export const SLOW_SPAN: SpanId = "tool";

export const TASKS = 30;
export const TRIALS = 5;
export const RUNS = TASKS * TRIALS;
/** Tasks where the code-based grader failed a correct answer (page). */
export const WRONG_GRADES = 4;
/** EXAMPLE: the cells of the 30 tasks that the grader got wrong. */
export const WRONG_CELLS: readonly number[] = [3, 11, 17, 24];

/** EXAMPLE: the chance that one try succeeds. */
export const P = 0.8;
export const K_MIN = 1;
export const K_MAX = 10;
export const K_DEFAULT = 5;

export const LAST_STEP = 7;

/** Share of the trace time spent in the slowest span, in whole percent. */
export function slowShare(): number {
  const tool = SPANS.find((s) => s.id === SLOW_SPAN);
  return Math.round(((tool?.dur ?? 0) / TRACE_SECONDS) * 100);
}

export function slowSeconds(): number {
  return SPANS.find((s) => s.id === SLOW_SPAN)?.dur ?? 0;
}

/** How many spans of the trace show at a step. */
export function spansShown(step: number): number {
  return step < 1 ? 0 : SPANS.length;
}

/** The chance of at least one correct result in k trials. */
export function passAt(k: number, p: number = P): number {
  return 1 - Math.pow(1 - p, k);
}

/** The chance that all k trials succeed. */
export function passAll(k: number, p: number = P): number {
  return Math.pow(p, k);
}

export function clampK(k: number): number {
  return Math.max(K_MIN, Math.min(K_MAX, Math.round(k)));
}

/** The k of the slider, from the `live` value; the stage starts at 5. */
export function kFrom(live: unknown): number {
  return typeof live === "number" && Number.isFinite(live) ? clampK(live) : K_DEFAULT;
}

/** A chance as a percent text with two decimals; never "100.00%" for a chance below 1. */
export function pct(v: number): string {
  const text = (v * 100).toFixed(2);
  if (text === "100.00" && v < 1) return ">99.99%";
  return `${text}%`;
}

/** EXAMPLE: the five tries of one task; at the last step the grader is fixed, so the wrongly failed try passes. */
export function tryOutcomes(step: number): readonly boolean[] {
  return step >= LAST_STEP ? [true, true, true, true, true] : [true, true, false, true, true];
}

export function gradeWrong(step: number): number {
  return step >= 6 && step < LAST_STEP ? WRONG_GRADES : 0;
}
