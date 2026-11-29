/**
 * The data behind the "VUs, duration and iterations" visual
 * (components/visuals/K6VusDurationIterationsStage.tsx).
 *
 * From the page: 10 VUs for 10 s, one request per iteration, average iteration 3.26 ms gives
 * 10 / 0.00326 x 10 = 30674.8 iterations (the author's run: 30451). 1000 shared iterations over
 * 10 VUs at 4.12 ms need about 0.412 s. With sleep(1) an iteration is a little over 1 s, so
 * 10 VUs in 10 s make a little under 100 iterations. Default maxDuration is 10 minutes.
 * Example numbers (not on the page): the slow server (100 ms per request) and the slider values.
 */

export const VUS = 10;
export const DURATION_S = 10;
/** Average iteration time of the page's first run, in ms. */
export const REQUEST_MS = 3.26;
export const SHARED_ITERATIONS = 1000;
/** Average iteration time of the page's shared-iterations run, in ms. */
export const SHARED_REQUEST_MS = 4.12;
/** EXAMPLE number, not on the page: a slow server answering in 100 ms. */
export const SLOW_REQUEST_MS = 100;
export const MAX_DURATION_MIN = 10;
/** The page's sleep(1). */
export const DEFAULT_SLEEP = 1;
export const SLEEP_MIN = 0;
export const SLEEP_MAX = 2;
export const SLEEP_STEP = 0.25;
/** The step (0-based) where sleep() is added and the slider starts to work. */
export const SLEEP_FROM_STEP = 4;

export type Mode = "duration" | "iterations";

/** The slider value, clamped. Anything else gives the default sleep(1). */
export function cleanSleep(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_SLEEP;
  return Math.min(SLEEP_MAX, Math.max(SLEEP_MIN, live));
}

export function vusAt(step: number): number {
  return step <= 0 ? 1 : VUS;
}

export function modeAt(step: number): Mode {
  return step === 3 ? "iterations" : "duration";
}

/** Request time in ms at a step. */
export function requestMsAt(step: number): number {
  if (step === 3) return SHARED_REQUEST_MS;
  if (step === 5) return SLOW_REQUEST_MS;
  return REQUEST_MS;
}

/** The sleep in seconds at a step: none before step 4, then the slider value. */
export function sleepAt(step: number, live: unknown): number {
  return step < SLEEP_FROM_STEP ? 0 : cleanSleep(live);
}

/** One iteration = the request plus the sleep, in seconds. */
export function iterationSeconds(requestMs: number, sleep: number): number {
  return requestMs / 1000 + sleep;
}

/** N = VUs x duration / iteration time, whole iterations. */
export function iterationsFor(vus: number, durationS: number, requestMs: number, sleep: number): number {
  return Math.floor((vus * durationS) / iterationSeconds(requestMs, sleep));
}

/** Time for a fixed number of iterations: iterations x iteration time / VUs, in seconds. */
export function secondsFor(iterations: number, vus: number, requestMs: number, sleep: number): number {
  return (iterations * iterationSeconds(requestMs, sleep)) / vus;
}

/** The iteration count shown at a step. Steps 0 and 1 show one loop for each VU. */
export function iterationsAt(step: number, live: unknown): number {
  if (step <= 0) return 1;
  if (step === 1) return VUS;
  if (step === 3) return SHARED_ITERATIONS;
  return iterationsFor(VUS, DURATION_S, requestMsAt(step), sleepAt(step, live));
}

/** The time to finish the fixed work (step 3 only). */
export function finishSeconds(): number {
  return secondsFor(SHARED_ITERATIONS, VUS, SHARED_REQUEST_MS, 0);
}

/** Whole number with thousands commas, the same in Node and the browser. */
export function fmtInt(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Seconds as "3.26 ms", "0.41 s" or "1 s". */
export function fmtTime(seconds: number): string {
  if (seconds < 0.1) return `${parseFloat((seconds * 1000).toFixed(2))} ms`;
  return `${parseFloat(seconds.toFixed(2))} s`;
}

/** A sleep value as text: "0 s", "0.25 s", "1 s". */
export function fmtSleep(sleep: number): string {
  return `${parseFloat(sleep.toFixed(2))} s`;
}
