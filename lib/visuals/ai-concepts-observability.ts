/**
 * The data behind the observability visual (components/visuals/AiConceptsObservabilityStage.tsx).
 *
 * The page's invented example: a test-fixer agent run. The trace is a tree: one root span
 * (invoke_agent) and five child spans (chat, execute_tool read_file, chat, execute_tool edit_file,
 * execute_tool run_tests). The durations are the page's example numbers (41 s root, 3 s, 0.1 s,
 * 4 s, 0.1 s, 30 s). They are example numbers, not measured values. The start offsets are
 * the sum of the spans before them. The root is longer than the sum of its children (37.2 s)
 * by 3.8 s of work that no child span covers (example). The stage and the chips take every number from here.
 */

export type SpanId = "run" | "chat1" | "read" | "chat2" | "edit" | "tests";
export type SpanKind = "agent" | "model" | "tool";

export type Span = { id: SpanId; name: string; kind: SpanKind; startMs: number; durMs: number; error?: string };

export const SPANS: readonly Span[] = [
  { id: "run", name: "invoke_agent test-fixer", kind: "agent", startMs: 0, durMs: 41000 },
  { id: "chat1", name: "chat <model>", kind: "model", startMs: 0, durMs: 3000 },
  { id: "read", name: "execute_tool read_file", kind: "tool", startMs: 3000, durMs: 100 },
  { id: "chat2", name: "chat <model>", kind: "model", startMs: 3100, durMs: 4000 },
  { id: "edit", name: "execute_tool edit_file", kind: "tool", startMs: 7100, durMs: 100 },
  { id: "tests", name: "execute_tool run_tests", kind: "tool", startMs: 7200, durMs: 30000, error: "timeout" },
];

export const SPAN_COUNT = SPANS.length;
export const ERROR_TYPE = "timeout";
export const TOTAL_MS = 41000;
export const CHILD_MS = SPANS.slice(1).reduce((sum, s) => sum + s.durMs, 0);

/** How many spans the trace holds at a step (0 to 6) of the visual, when the full trace is logged. */
export function spansAt(step: number, full: boolean): number {
  if (!full) return 0;
  const byStep = [1, 2, 3, 4, 5, 6, 6];
  return byStep[Math.max(0, Math.min(step, 6))] ?? 6;
}

/** The spans you can read at a step. With only the final answer logged you can read none. */
export function visibleSpans(step: number, full: boolean): readonly Span[] {
  return SPANS.slice(0, spansAt(step, full));
}

/** The time so far at a step: the end of the latest span you can see (0 before any span). */
export function msAt(step: number, full: boolean): number {
  const byStep = [0, 3000, 3100, 7100, 7200, 37200, 41000];
  return full ? (byStep[Math.max(0, Math.min(step, 6))] ?? 0) : 0;
}

/** How many error spans you can see at a step. */
export function errorsAt(step: number, full: boolean): number {
  return visibleSpans(step, full).filter((s) => s.error).length;
}

/** The slowest child span among those you can see (the root is always the longest). */
export function slowestChild(step: number, full: boolean): Span | null {
  const kids = visibleSpans(step, full).filter((s) => s.id !== "run");
  if (kids.length === 0) return null;
  return kids.reduce((a, b) => (b.durMs > a.durMs ? b : a));
}

/** Seconds as text: "30 s", "0.1 s", "41 s". */
export function secText(ms: number): string {
  const s = ms / 1000;
  return `${Number.isInteger(s) ? s : s.toFixed(1)} s`;
}

/** The cause the trace shows at the last step: the failed tool span has no model call after it. */
export function modelCallAfterFailure(): boolean {
  const i = SPANS.findIndex((s) => s.error);
  return SPANS.slice(i + 1).some((s) => s.kind === "model");
}
