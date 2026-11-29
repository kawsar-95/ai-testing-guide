/**
 * The data behind the observability visual (components/visuals/ArchitectureObservabilityStage.tsx).
 *
 * From the page (real figures): login p95 latency goes from 300 ms to 3 s; the logs show timeouts
 * from the SMS provider; one trace of a slow login shows the SMS call takes 2.5 s.
 * EXAMPLE NUMBERS (not on the page): the other spans of the sample trace take 0.1 s (API gateway),
 * 0.3 s (backend) and 0.1 s (DB), so the trace is 0.5 s plus the SMS span (0.5 + 2.5 = 3 s, which
 * matches the page's 3 s). The request IDs and log lines are made-up samples too.
 * All times are whole milliseconds, so no float sums. Chips and stage take every number from here.
 */

export const NORMAL_P95_MS = 300;
export const SLOW_P95_MS = 3000;
export const SMS_PAGE_MS = 2500;
export const SMS_MIN_MS = 100;
export const SMS_MAX_MS = 2500;
export const SMS_STEP_MS = 100;
/** The time axis of the trace panel: 0 to 3 s. */
export const AXIS_MAX_MS = 3000;

// Example numbers: the spans other than the SMS call.
export const GATEWAY_OWN_MS = 100;
export const BACKEND_MS = 300;
export const DB_MS = 100;
export const OTHERS_MS = GATEWAY_OWN_MS + BACKEND_MS + DB_MS;

export type SpanId = "gateway" | "backend" | "db" | "sms";
export type Span = { id: SpanId; startMs: number; durMs: number };

export function clampSms(ms: number): number {
  return Math.max(SMS_MIN_MS, Math.min(SMS_MAX_MS, Math.round(ms)));
}

/** Trace total: the other spans plus the SMS call. */
export function totalMs(smsMs: number): number {
  return OTHERS_MS + clampSms(smsMs);
}

/** Share of the trace time spent in the SMS call, in whole percent. */
export function sharePercent(smsMs: number): number {
  return Math.round((clampSms(smsMs) / totalMs(smsMs)) * 100);
}

/** The API gateway span covers the whole trace; its children run one after the other. */
export function spansFor(smsMs: number): readonly Span[] {
  const sms = clampSms(smsMs);
  return [
    { id: "gateway", startMs: 0, durMs: totalMs(sms) },
    { id: "backend", startMs: GATEWAY_OWN_MS, durMs: BACKEND_MS },
    { id: "db", startMs: GATEWAY_OWN_MS + BACKEND_MS, durMs: DB_MS },
    { id: "sms", startMs: OTHERS_MS, durMs: sms },
  ];
}

/** The longest child span (the gateway span is the parent, so it is not counted). */
export function slowestId(smsMs: number): SpanId {
  let best: Span | undefined;
  for (const s of spansFor(smsMs).slice(1)) if (!best || s.durMs > best.durMs) best = s;
  return best ? best.id : "sms";
}

/** 300 ms, 2.5 s, 3 s: milliseconds under one second, seconds above. */
export function fmtMs(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  return ms % 1000 === 0 ? `${ms / 1000} s` : `${(ms / 1000).toFixed(1)} s`;
}

export type View = "metrics" | "logs" | "trace";

/** What the big panel shows at a step. */
export function viewFor(step: number): View {
  if (step >= 4 && step <= 6) return "trace";
  if (step >= 2) return "logs";
  return "metrics";
}

/** Step 3 to 6 the logs and the trace share one ID; step 7 takes it away. */
export function idShared(step: number): boolean {
  return step >= 3 && step <= 6;
}

/** How many of the three signals (metrics, logs, traces) have been used by a step. */
export function signalsSeen(step: number): number {
  if (step >= 4) return 3;
  if (step >= 2) return 2;
  return step >= 1 ? 1 : 0;
}

/** Example IDs. The traced slow login is TRACE_ID; another login is mixed into the logs. */
export const TRACE_ID = "a1f3";
export const OTHER_ID = "c9d2";

export type LogLine = { svc: string; msg: "login" | "code" | "timeout"; id: string };

/** Example log lines: two logins mixed together. */
export const LOG_LINES: readonly LogLine[] = [
  { svc: "gateway", msg: "login", id: TRACE_ID },
  { svc: "gateway", msg: "login", id: OTHER_ID },
  { svc: "backend", msg: "code", id: TRACE_ID },
  { svc: "sms-client", msg: "timeout", id: OTHER_ID },
  { svc: "sms-client", msg: "timeout", id: TRACE_ID },
];

/** Lines that belong to the traced request, when the ID is shared. */
export function joinedLines(step: number): number {
  return idShared(step) ? LOG_LINES.filter((l) => l.id === TRACE_ID).length : 0;
}
