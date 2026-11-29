/**
 * The data behind the AI infrastructure visual (components/visuals/AiInfrastructureStage.tsx).
 *
 * The page teaches: the autoscaler adds Pods, but the Claude API limits are for the whole
 * organization, so more Pods send more requests into the same limit and some calls get a 429.
 * The team adds a queue and respects `retry-after`. A new Pod is kept away from traffic by its
 * readiness probe until it is ready.
 *
 * EXAMPLE NUMBERS (not on the page): 3 Pods at the start, 100 requests per minute from each
 * Pod, and an RPM limit of 500. The multiplier of the slider is also an example.
 */

export const BASE_PODS = 3;
export const MAX_MULT = 4;
/** Example: requests per minute that one ready Pod sends to the model API. */
export const PER_POD = 100;
/** Example: the RPM limit of the model API. It does not grow with the Pods. */
export const LIMIT = 500;
/** The default traffic multiplier: "traffic doubles". */
export const DEFAULT_MULT = 2;
/** The bar of the stage ends here (the most requests at the top multiplier). */
export const MAX_REQ = BASE_PODS * MAX_MULT * PER_POD;

export function clampMult(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : DEFAULT_MULT;
  return Math.max(1, Math.min(MAX_MULT, n));
}

export type Scene = {
  mult: number;
  pods: number;
  /** Pods that take traffic (a new Pod waits for its readiness probe). */
  ready: number;
  /** Requests per minute that the Pods send. */
  sending: number;
  /** Requests per minute that the API accepts. */
  accepted: number;
  /** Requests over the limit. */
  over: number;
  /** The 429 count the app sees (no queue yet). */
  errors429: number;
  /** Requests that wait in the queue (after the queue is added). */
  queued: number;
};

export function sceneFor(step: number, live: unknown): Scene {
  const m = clampMult(live);
  const mult = step <= 0 ? 1 : m;
  const pods = step <= 1 ? BASE_PODS : BASE_PODS * m;
  const ready = step <= 3 ? BASE_PODS : pods;
  const sending = ready * PER_POD;
  const over = Math.max(0, sending - LIMIT);
  const accepted = Math.min(sending, LIMIT);
  const errors429 = step >= 5 && step < 6 ? over : 0;
  const queued = step >= 6 ? over : 0;
  return { mult, pods, ready, sending, accepted, over, errors429, queued };
}

/** The 429 count with no queue, for a number of Pods. The formula of the page's story. */
export function errors429For(pods: number): number {
  return Math.max(0, pods * PER_POD - LIMIT);
}
