/**
 * The data behind the "three ways to push events" visual
 * (components/visuals/LongPollingWsSseStage.tsx).
 *
 * The page says: long polling holds a request and the client sends a new one after each answer;
 * SSE is one open one-way response (text/event-stream) that the browser reopens when it closes;
 * a WebSocket starts as an HTTP Upgrade request, gets "101 Switching Protocols", and then both
 * sides send on the same connection. After an abnormal closure a WebSocket client should wait a
 * random delay (0 to 5 seconds is given as a reasonable start), then longer each time.
 *
 * Example numbers (not on the page): the event count (default 5, slider 1 to 10) and the
 * 10,000 clients of the mass reconnect. The positions in JITTER are a sample of random delays.
 */

export type Mode = "lp" | "sse" | "ws";

export const MODES: readonly Mode[] = ["lp", "sse", "ws"];

/** Example: events pushed in one run. */
export const DEFAULT_EVENTS = 5;
export const MIN_EVENTS = 1;
export const MAX_EVENTS = 10;
/** Example: clients that lose the connection at the same moment. */
export const CLIENTS_EXAMPLE = 10000;
/** The page's reasonable start for the first random reconnect delay, in seconds. */
export const RETRY_MAX_S = 5;
/** Example random delays as a fraction of 0 to 5 s, one for each drawn client. */
export const JITTER: readonly number[] = [0.04, 0.17, 0.29, 0.41, 0.55, 0.66, 0.8, 0.94];

export const STEP_COUNT = 7;
/** The step where each mode first appears. */
export const FIRST_STEP: Readonly<Record<Mode, number>> = { lp: 0, sse: 2, ws: 4 };

/** The slider value, kept in range. An unknown value means the default. */
export function eventsFrom(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_EVENTS;
  return Math.max(MIN_EVENTS, Math.min(MAX_EVENTS, Math.round(live)));
}

/** The mode the step talks about. The last step is about a WebSocket that broke. */
export function activeMode(step: number): Mode {
  if (step <= 1) return "lp";
  if (step <= 3) return "sse";
  return "ws";
}

export function started(mode: Mode, step: number): boolean {
  return step >= FIRST_STEP[mode];
}

/** Requests sent by long polling: one held at the start, then a new one after each answer. */
export function lpRequests(step: number, events: number): number {
  return step >= 1 ? events + 1 : 1;
}

/** Requests answered so far by long polling (each answered request is a full HTTP message). */
export function lpAnswered(step: number, events: number): number {
  return step >= 1 ? events : 0;
}

/** SSE: one request, plus one more when the browser reconnects (step 3). */
export function sseRequests(step: number): number {
  if (step < 2) return 0;
  return step < 3 ? 1 : 2;
}

/** WebSocket: one Upgrade request, plus one more after the break (step 6). */
export function wsRequests(step: number): number {
  if (step < 4) return 0;
  return step < 6 ? 1 : 2;
}

/** Which way data flows on a mode's connection. Long polling and SSE push from the server. */
export function direction(mode: Mode): "server-to-client" | "both" {
  return mode === "ws" ? "both" : "server-to-client";
}
