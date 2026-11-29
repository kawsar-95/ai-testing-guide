/**
 * The data behind the voice-agent turn visual (components/visuals/VoiceAgentsTurnStage.tsx).
 *
 * The page says: the VAD finds when the caller stops speaking, a shorter `silence_duration_ms`
 * ends the turn sooner, and a tester records the time from the end of the caller's speech to
 * the first audio of the answer. The page gives no times. EXAMPLE NUMBERS (not measured): a tool
 * call of 400 ms, model time of 500 ms, and a caller who pauses for 600 ms mid-sentence. The
 * slider range of 200 to 1200 ms is also an example. Chips and stage take every number from here.
 */

export const SILENCE_MIN = 200;
export const SILENCE_MAX = 1200;
export const SILENCE_STEP = 100;
/** Where the slider starts (example). */
export const SILENCE_DEFAULT = 500;

/** Example: time spent in the tool call, in ms. */
export const TOOL_MS = 400;
/** Example: model time until the first audio, in ms (simplified as one block). */
export const MODEL_MS = 500;
/** Example: a caller who pauses to think in the middle of a sentence, in ms. */
export const PAUSE_MS = 600;

/** Every slider value, from the lowest to the highest. */
export function silenceValues(): readonly number[] {
  const out: number[] = [];
  for (let v = SILENCE_MIN; v <= SILENCE_MAX; v += SILENCE_STEP) out.push(v);
  return out;
}

/** Keep a value inside the slider range, on a step. */
export function clampSilence(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? value : SILENCE_DEFAULT;
  const stepped = Math.round(n / SILENCE_STEP) * SILENCE_STEP;
  return Math.max(SILENCE_MIN, Math.min(SILENCE_MAX, stepped));
}

/** Delay from the end of the caller's speech to the first audio: silence + tool + model. */
export function latencyMs(silence: number): number {
  return silence + TOOL_MS + MODEL_MS;
}

/** The agent cuts the caller off when the setting is shorter than the caller's pause. */
export function cutsOff(silence: number): boolean {
  return silence < PAUSE_MS;
}

/** The lowest slider value that does not cut off the example pause. */
export function safestSilence(): number {
  return silenceValues().find((v) => !cutsOff(v)) ?? SILENCE_MAX;
}

/** Time since the caller stopped speaking, at a step of the visual (0 to 6). */
export function msSoFar(step: number, silence: number): number {
  if (step <= 0) return 0;
  if (step <= 2) return silence;
  if (step === 3) return silence + TOOL_MS;
  if (step <= 5) return latencyMs(silence);
  return silence;
}

/** The step at which each part of the delay is drawn. */
export const STEP_SILENCE = 1;
export const STEP_TURN_ENDED = 2;
export const STEP_TOOL = 3;
export const STEP_AUDIO = 4;
export const STEP_BARGE_IN = 5;
export const STEP_PAUSE = 6;
