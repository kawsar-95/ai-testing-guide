/**
 * The data behind the "what is performance testing" visual
 * (components/visuals/K6WhatIsPerformanceTestingStage.tsx).
 *
 * The page names three measures: response time (k6 `http_req_duration`), throughput
 * (`http_reqs`) and error rate (`http_req_failed`), and says a component that misses its
 * performance requirements is a bottleneck. It gives no numbers. EXAMPLE NUMBERS (ours, not
 * from the page): the shop serves 300 requests a second, a user sends 1 request a second,
 * the fast response is 200 ms, and the example SLO is 500 ms and 1% errors. Above the
 * capacity the extra requests queue (slower) or fail (errors).
 */

/** Example numbers, not from the page. */
export const CAPACITY = 300;
export const BASE_MS = 200;
export const MIN_USERS = 1;
export const MAX_USERS = 1000;
/** Example SLO: response time at most 500 ms and at most 1% errors. */
export const SLO_MS = 500;
export const SLO_ERROR_PCT = 1;

/** Axis limits of the three bars (example scale). */
export const LATENCY_AXIS_MS = 700;
export const THROUGHPUT_AXIS = 400;

/** The users the stage shows at each step before the reader moves the slider. */
export const STEP_USERS: readonly number[] = [1, 10, 200, 300, 600, 1000, 600];

/** Users at a step. `live` is the slider value; before it is moved the step sets the users. */
export function usersFor(step: number, live: unknown): number {
  if (typeof live === "number" && Number.isFinite(live)) {
    return Math.max(MIN_USERS, Math.min(MAX_USERS, Math.round(live)));
  }
  const i = Math.max(0, Math.min(step, STEP_USERS.length - 1));
  return STEP_USERS[i] ?? MIN_USERS;
}

/** Requests handled each second: it follows the users until the capacity, then stays flat. */
export function throughput(users: number): number {
  return Math.min(users, CAPACITY);
}

/** Response time in ms: flat below the capacity, then it grows with the users. */
export function latencyMs(users: number): number {
  return users <= CAPACITY ? BASE_MS : Math.round((BASE_MS * users) / CAPACITY);
}

/** Share of failed requests, in percent (0 to 100). */
export function errorPct(users: number): number {
  return users <= CAPACITY ? 0 : Math.round((1 - CAPACITY / users) * 100);
}

export type Load = "ok" | "full" | "over";

/** Below the capacity, exactly at it, or past it. */
export function loadState(users: number): Load {
  return users < CAPACITY ? "ok" : users === CAPACITY ? "full" : "over";
}

/** Does the run stay inside the example SLO? */
export function passesSlo(users: number): boolean {
  return latencyMs(users) <= SLO_MS && errorPct(users) <= SLO_ERROR_PCT;
}

/** Bar heights as a fraction (0 to 1) of each axis. */
export function latencyFrac(users: number): number {
  return Math.min(latencyMs(users) / LATENCY_AXIS_MS, 1);
}
export function throughputFrac(users: number): number {
  return Math.min(throughput(users) / THROUGHPUT_AXIS, 1);
}
export function errorFrac(users: number): number {
  return errorPct(users) / 100;
}
