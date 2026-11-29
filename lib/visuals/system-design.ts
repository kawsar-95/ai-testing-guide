/**
 * The data behind the System Design visual (components/visuals/SystemDesignStage.tsx).
 *
 * From the page: the router sends easy questions to a cached FAQ answer and the rest to the RAG
 * path; nightly jobs use the batch API at 50% of the standard price; under overload a design can
 * serve degraded responses (a smaller model, fewer chunks) and under extreme overload it may only
 * return errors.
 *
 * EXAMPLE NUMBERS (not on the page): the traffic range 10 to 200 requests/min, the cache hit
 * rate of 60%, the limit of 40 model calls/min, and the point where degraded answers stop (1.5
 * times the limit). The page gives no figures for these. The 50% batch price is from the page.
 */

export type Mode = "full" | "degraded" | "errors";

export const LOAD_MIN = 10;
export const LOAD_MAX = 200;
export const LOAD_STEP = 10;
/** Example: share of questions the router marks FAQ and answers from the cache. */
export const HIT_PCT = 60;
/** Example: model calls per minute the app can serve with the full RAG path. */
export const CAP = 40;
/** Example: the degraded path (small model, fewer chunks) serves up to this many calls/min. */
export const DEGRADE_MAX = CAP * 1.5;
/** From the page: the batch API charges 50% of the standard price. */
export const BATCH_PRICE_PCT = 50;

export function clampLoad(load: number): number {
  const n = Number.isFinite(load) ? Math.round(load) : LOAD_MIN;
  return Math.max(LOAD_MIN, Math.min(LOAD_MAX, n));
}

/** Requests per minute the cache answers. */
export function hitsPerMin(load: number): number {
  return Math.round((clampLoad(load) * HIT_PCT) / 100);
}

/** Requests per minute that reach the model: load x (1 - hit rate). */
export function callsPerMin(load: number): number {
  return clampLoad(load) - hitsPerMin(load);
}

/** Calls over the limit, as a whole percent. Over 100 means over the limit. */
export function capacityPct(load: number): number {
  return Math.round((callsPerMin(load) / CAP) * 100);
}

export function modeFor(load: number): Mode {
  const calls = callsPerMin(load);
  if (calls <= CAP) return "full";
  if (calls <= DEGRADE_MAX) return "degraded";
  return "errors";
}

/** Calls per minute that get an error: the excess over what the degraded path can serve. */
export function errorsPerMin(load: number): number {
  return Math.max(0, callsPerMin(load) - DEGRADE_MAX);
}

/** Calls per minute that get an answer (full or degraded). */
export function servedPerMin(load: number): number {
  return callsPerMin(load) - errorsPerMin(load);
}

/** The traffic a step shows until the user moves the slider. */
export function loadAtStep(step: number): number {
  const byStep = [60, 60, 60, 60, 100, 120, 200];
  return byStep[Math.max(0, Math.min(step, byStep.length - 1))] ?? 60;
}

/** Price of a batch job against a real-time job that costs `standard`. */
export function batchPrice(standard: number): number {
  return (standard * BATCH_PRICE_PCT) / 100;
}
