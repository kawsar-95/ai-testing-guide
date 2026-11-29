/**
 * The data behind the "Retries that multiply" visual (components/visuals/AiReliabilityEngineeringStage.tsx).
 *
 * From the page: the Claude Python SDK makes 2 retries by default (3 attempts), a team loop that
 * tries each call up to 3 times around the SDK gives 3 x 3 = 9 API calls, the SDK stops a request
 * after 10 minutes by default, and the fix uses one retry layer and a 30 second timeout.
 * Example numbers (not on the page): the slider range 1 to 5 for the outer loop, and the heights
 * of the traffic bars. The chips and the stage take every number from these rules.
 */

/** Retries the SDK makes by default (page). */
export const SDK_RETRIES = 2;
/** Attempts of one SDK call: the first try plus its retries. */
export const SDK_ATTEMPTS = SDK_RETRIES + 1;
/** Tries of the team's own loop in the page's example. */
export const APP_ATTEMPTS = 3;
/** Slider range for the outer loop (example numbers). */
export const MIN_OUTER = 1;
export const MAX_OUTER = 5;
/** The timeout of the fix, and the SDK default of 10 minutes, in seconds (page). */
export const TIMEOUT_S = 30;
export const DEFAULT_TIMEOUT_S = 600;
/** Example heights of the traffic bars of the last step (not on the page). */
export const RAMP_BARS: readonly number[] = [1, 2, 3, 4, 5];

/** API calls made for one user message: the layers multiply. */
export function apiCalls(outer: number, sdk: number): number {
  return outer * sdk;
}

export function clampOuter(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : APP_ATTEMPTS;
  return Math.max(MIN_OUTER, Math.min(MAX_OUTER, n));
}

export type Scene = {
  /** Tries of the outer app loop (1 when there is no outer loop). */
  outer: number;
  /** Attempts of the SDK for one try. */
  sdk: number;
  /** Rows of calls drawn as made (the others are outlines). */
  litRows: number;
  /** API calls made so far. */
  calls: number;
  /** The outer loop is part of the picture. */
  loop: boolean;
  timeoutS: number | null;
  fallback: boolean;
  ramp: boolean;
};

/** What the stage shows at a step (0 to 7). `live` is the slider value (the outer loop tries). */
export function sceneFor(step: number, live: unknown): Scene {
  const s = Math.max(0, Math.min(step, 7));
  const loop = s === 2 || s === 3;
  const outer = loop ? clampOuter(live) : 1;
  const sdk = s === 0 ? 1 : SDK_ATTEMPTS;
  const litRows = s === 2 ? 1 : outer;
  return {
    outer,
    sdk,
    litRows,
    calls: apiCalls(litRows, sdk),
    loop,
    timeoutS: s >= 5 ? TIMEOUT_S : null,
    fallback: s >= 6,
    ramp: s === 7,
  };
}

/** Width of a timeout bar, to scale: the 10 minute default is `max` wide. */
export function barWidth(seconds: number, max: number): number {
  return Math.round(((seconds / DEFAULT_TIMEOUT_S) * max) * 100) / 100;
}
