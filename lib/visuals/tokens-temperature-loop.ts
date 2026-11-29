/**
 * The data behind the tokens and temperature visual (components/visuals/TokensTemperatureLoopStage.tsx).
 *
 * The page teaches: text becomes tokens, the model gives a probability to every possible next
 * token, the service picks one with the temperature rule (0 is close to argmax, higher flattens
 * the probabilities before the draw), the token joins the text and the loop repeats, and
 * `max_tokens` cuts the answer off with stop_reason "max_tokens".
 *
 * EXAMPLE NUMBERS (the page gives none, so all of these are made up for the picture):
 * the token split of the prompt, the five candidate tokens and their scores (logits), the
 * softmax form of the "flatten" rule, the fixed draw of 0.70, the answer tail and max_tokens = 6.
 * The page says only that the probabilities get flatter as temperature rises.
 */

/** The prompt of the page's Python example, split into tokens (an example split, not a real tokenizer). */
export const PROMPT_TOKENS: readonly string[] = ["Name", "three", "colours", "used", "in", "web", "design", "."];
export const INPUT_TOKENS = PROMPT_TOKENS.length;

/** Five candidate next tokens (example), with example scores, best first. */
export const CANDIDATES: readonly string[] = ["Red", "Blue", "Green", "Black", "Pink"];
export const LOGITS: readonly number[] = [3.0, 2.0, 1.0, 0.5, 0.0];

/** The tail of the example answer after the first token (example). */
export const ANSWER_TAIL: readonly string[] = [",", "gold", ",", "and", "white"];

/** The example cap: the answer is cut off when it has this many tokens. */
export const MAX_TOKENS = 6;

/** The sampler's random draw, fixed so the picture is the same every time (example). */
export const DRAW = 0.7;

/** Temperature in tenths: 0 to 1.5 (example range). */
export const MIN_TENTHS = 0;
export const MAX_TENTHS = 15;
export const STEP_TENTHS = 1;
export const DEFAULT_TENTHS = 10;

/** Step numbers of the visual. */
export const STEP_SCORES = 1;
export const STEP_ZERO = 2;
export const STEP_SLIDER = 3;
export const STEP_DRAW = 4;
export const STEP_JOIN = 5;
export const STEP_CUT = 6;

export function clampTenths(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_TENTHS;
  return Math.max(MIN_TENTHS, Math.min(MAX_TENTHS, Math.round(value)));
}

/** The temperature that is in force at a step: 1.0 to show the scores, 0 at step 2, then the slider. */
export function effectiveTenths(step: number, live: unknown): number {
  if (step < STEP_ZERO) return DEFAULT_TENTHS;
  if (step === STEP_ZERO) return 0;
  return clampTenths(live);
}

/** The probabilities of the candidates. Temperature 0 is argmax; above 0 it is softmax(logit / T). */
export function probabilities(tenths: number): readonly number[] {
  if (tenths <= 0) return LOGITS.map((_, i) => (i === 0 ? 1 : 0));
  const t = tenths / 10;
  const exps = LOGITS.map((l) => Math.exp(l / t));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

export function percents(tenths: number): readonly number[] {
  return probabilities(tenths).map((p) => Math.round(p * 100));
}

/** Share of the top token, in percent. */
export function topShare(tenths: number): number {
  return percents(tenths)[0] ?? 0;
}

/** Index of the token the fixed draw picks. */
export function winnerIndex(tenths: number): number {
  const probs = probabilities(tenths);
  let cum = 0;
  for (let i = 0; i < probs.length; i++) {
    cum += probs[i] ?? 0;
    if (DRAW < cum) return i;
  }
  return probs.length - 1;
}

export function winnerName(tenths: number): string {
  return CANDIDATES[winnerIndex(tenths)] ?? "";
}

/** Expected number of runs out of 10 in which the top token wins (an expected value, an example). */
export function topWinsOf10(tenths: number): number {
  return Math.round(10 * (probabilities(tenths)[0] ?? 0));
}

/** The tokens of the answer at a step: none before step 5, the winner at step 5, the cut-off answer at step 6. */
export function generated(step: number, tenths: number): readonly string[] {
  if (step < STEP_JOIN) return [];
  const first = winnerName(tenths);
  if (step === STEP_JOIN) return [first];
  return [first, ...ANSWER_TAIL].slice(0, MAX_TOKENS);
}

export function stopReason(step: number): string {
  return step >= STEP_CUT ? "max_tokens" : "end_turn";
}
