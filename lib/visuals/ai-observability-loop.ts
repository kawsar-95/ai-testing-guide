/**
 * The data behind the AI observability visual (components/visuals/AiObservabilityLoopStage.tsx).
 *
 * The page teaches the loop: collect traces -> sample a subset -> run an eval metric on the
 * sample -> alert if it degrades. A trace is one call; a span is a sub-step inside it (e.g. one
 * retrieval call); a session groups the traces of one conversation.
 * The page gives NO numbers. Every number here is an EXAMPLE: 1000 traces, a 5% sample,
 * 2 spans per trace, 4 traces per session, a 0.80 alert line, 90% baseline quality.
 */

export const TRACES = 1000;
export const SAMPLE_RATE = 0.05;
export const SPANS_PER_TRACE = 2;
export const TRACES_PER_SESSION = 4;
export const THRESHOLD = 0.8;
export const BASELINE_QUALITY = 0.9;

/** The slider: quality of live answers after the drop, in percent. */
export const QUALITY_MIN = 50;
export const QUALITY_MAX = 100;
export const QUALITY_STEP = 5;
export const DEFAULT_DROP = 60;

export const SAMPLE = Math.round(TRACES * SAMPLE_RATE);
export const SESSIONS = TRACES / TRACES_PER_SESSION;
export const LAST_STEP = 6;

export function clampQuality(q: number): number {
  if (!Number.isFinite(q)) return DEFAULT_DROP;
  return Math.max(QUALITY_MIN, Math.min(QUALITY_MAX, Math.round(q)));
}

/** The quality of the live answers at a step: healthy until the last step, then the slider value. */
export function qualityAt(step: number, livePercent: number): number {
  return step >= LAST_STEP ? clampQuality(livePercent) / 100 : BASELINE_QUALITY;
}

/** How many of the sampled traces pass the eval metric. */
export function passCount(quality: number): number {
  return Math.round(SAMPLE * quality);
}

/** The score: the mean of the metric, here the fraction of the sample that passes. */
export function score(quality: number): number {
  return passCount(quality) / SAMPLE;
}

export function alerts(s: number): boolean {
  return s < THRESHOLD;
}

/** Whether sample cell i passes. A fixed spread (7 and 50 share no factor), so fails are not bunched. */
export function cellPasses(i: number, pass: number): boolean {
  return (i * 7) % SAMPLE < pass;
}

/** Traces collected so far at a step: one call, then all of the traffic. */
export function tracesAt(step: number): number {
  return step < 2 ? 1 : TRACES;
}

export function fmt(n: number): string {
  return n.toFixed(2);
}
