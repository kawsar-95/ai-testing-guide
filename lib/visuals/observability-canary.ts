/**
 * The data behind the observability canary visual (components/visuals/ObservabilityCanaryStage.tsx).
 *
 * From the page: an alert needs a threshold (from a baseline, not a guess), a window (how long the
 * metric must be out of line) and an owner. One bad request is noise; a windowed aggregate is a
 * signal. A canary is a fixed dataset run on a schedule; a silent model update changes the model
 * under the same id. The page's alert example uses faithfulness threshold 0.85, window 1h, owner
 * team-ai-quality.
 *
 * EXAMPLE NUMBERS (not on the page): the baseline 0.90, the 14 hourly scores, the single bad
 * score 0.74, the score after the update (about 0.78) and the update at hour 7. All scores are
 * kept in hundredths (90 = 0.90) so the comparisons are exact.
 */

/** Example baseline score, from a week of normal data (hundredths). */
export const BASELINE = 90;
/** Example allowed drop below the baseline (hundredths). */
export const ALLOWED_DROP = 5;
/** The threshold comes from the baseline: 90 - 5 = 85, the page's faithfulness threshold 0.85. */
export const THRESHOLD = BASELINE - ALLOWED_DROP;

export const OWNER = "team-ai-quality";
export const MODEL_ID = "v1";
/** The retrieved chunk ids shown in the trace (example ids). */
export const CHUNK_IDS: readonly string[] = ["c12", "c07"];

/** Example: the provider swaps the model before this point (0-based). Same id, new weights. */
export const UPDATE_AT = 7;
export const POINTS = 14;
export const MIN_WINDOW = 1;
export const MAX_WINDOW = 6;
export const DEFAULT_WINDOW = 3;

/** Example hourly scores before the update. Index 4 is one bad score: noise. */
const BEFORE: readonly number[] = [90, 91, 89, 90, 74, 90, 91];
/** Example scores after the update, when the provider did swap the model. */
const AFTER_UPDATED: readonly number[] = [78, 79, 77, 78, 79, 78, 77];
/** The same hours when the provider did not change anything. */
const AFTER_SAME: readonly number[] = [90, 89, 91, 90, 90, 89, 91];

export type Live = { window: number; update: boolean };
export const DEFAULT_LIVE: Live = { window: DEFAULT_WINDOW, update: true };

export function clampWindow(n: number): number {
  return Math.max(MIN_WINDOW, Math.min(MAX_WINDOW, Math.round(Number.isFinite(n) ? n : DEFAULT_WINDOW)));
}

/** Reads the `live` value of the stage; anything else gives the defaults. */
export function readLive(live: unknown): Live {
  if (typeof live !== "object" || live === null) return DEFAULT_LIVE;
  const o = live as { window?: unknown; update?: unknown };
  return {
    window: typeof o.window === "number" ? clampWindow(o.window) : DEFAULT_WINDOW,
    update: typeof o.update === "boolean" ? o.update : true,
  };
}

/** The 14 example scores (hundredths) with or without the silent update. */
export function scores(update: boolean): readonly number[] {
  return [...BEFORE, ...(update ? AFTER_UPDATED : AFTER_SAME)];
}

export function fmt(hundredths: number): string {
  return (hundredths / 100).toFixed(2);
}

/** How many of the 14 points are plotted at a step (0 to 7) of the visual. */
export function visibleCount(step: number): number {
  const byStep = [0, 0, 4, 4, 5, 8, 14, 14];
  return byStep[Math.max(0, Math.min(step, 7))] ?? 14;
}

/** The alert condition at point i: the last `window` scores are all below the threshold. */
export function conditionAt(series: readonly number[], i: number, window: number): boolean {
  if (i < window - 1) return false;
  for (let k = i - window + 1; k <= i; k++) {
    if ((series[k] ?? 100) >= THRESHOLD) return false;
  }
  return true;
}

/** The points where an alert starts: the condition is true now and was not true just before. */
export function fireAt(update: boolean, window: number): readonly number[] {
  const series = scores(update);
  const out: number[] = [];
  for (let i = 0; i < series.length; i++) {
    if (conditionAt(series, i, window) && !conditionAt(series, i - 1, window)) out.push(i);
  }
  return out;
}

/** A false alarm is an alert that starts before the update, or when there is no update. */
export function isFalseAlarm(index: number, update: boolean): boolean {
  return !update || index < UPDATE_AT;
}

/** The alerts that have fired among the points plotted at this step. */
export function firedSoFar(step: number, live: Live): readonly number[] {
  return fireAt(live.update, live.window).filter((i) => i < visibleCount(step));
}

export function falseCount(step: number, live: Live): number {
  return firedSoFar(step, live).filter((i) => isFalseAlarm(i, live.update)).length;
}

/** Hours between the update and the real alert (one point each hour), or null if it never fires. */
export function detectionDelay(live: Live): number | null {
  if (!live.update) return null;
  const real = fireAt(true, live.window).find((i) => i >= UPDATE_AT);
  return real === undefined ? null : real - UPDATE_AT;
}

/** The latest plotted score at a step, or null before the first run. */
export function latestScore(step: number, live: Live): number | null {
  const n = visibleCount(step);
  return n === 0 ? null : (scores(live.update)[n - 1] ?? null);
}
