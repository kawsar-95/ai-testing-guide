/**
 * The data behind the next-token visual (components/visuals/AiMlNextTokenStage.tsx).
 *
 * The page teaches: a model produces a probability distribution over the next token, the
 * service picks one, and the temperature setting controls how that pick is made (low =
 * repeatable, high = varied). A model test checks a property over several runs and gives a
 * score; the threshold is fixed before scoring.
 *
 * EXAMPLE NUMBERS (not on the page): the four tokens, their logits 3, 2, 1, 0, the five fixed
 * "dice" values, which tokens satisfy the property, and the 80% pass line. The slider range
 * 0.1 to 1.5 is also an example. The odds are p_i = softmax(logit_i / T).
 */

export type Token = { word: string; logit: number; /** Does an answer starting with this token satisfy the example property? */ ok: boolean };

/** Example next-token options after the example prompt. */
export const PROMPT = "Capital of France?";
export const TOKENS: readonly Token[] = [
  { word: "Paris", logit: 3, ok: true },
  { word: "The", logit: 2, ok: true },
  { word: "It", logit: 1, ok: true },
  { word: "Lyon", logit: 0, ok: false },
];

/** Example fixed dice: run k picks the token whose slice of the odds holds DICE[k]. No randomness, so every render agrees. */
export const DICE: readonly number[] = [0.08, 0.35, 0.58, 0.77, 0.94];
export const RUNS = DICE.length;

export const T_MIN = 0.1;
export const T_MAX = 1.5;
export const T_STEP = 0.1;
export const T_DEFAULT = 1.0;
/** Example pass line, fixed before scoring (the page's rule is to fix it first; 80% is ours). */
export const PASS_LINE = 0.8;

export function clampT(t: unknown): number {
  const n = typeof t === "number" && Number.isFinite(t) ? t : T_DEFAULT;
  return Math.round(Math.min(T_MAX, Math.max(T_MIN, n)) * 10) / 10;
}

/** The odds of each token: softmax of logit / T. They sum to 1. */
export function odds(t: number): readonly number[] {
  const temp = clampT(t);
  const exps = TOKENS.map((k) => Math.exp(k.logit / temp));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

/** Top token share in whole percent. */
export function topSharePct(t: number): number {
  return Math.round(Math.max(...odds(t)) * 100);
}

export function pct(p: number): number {
  return Math.round(p * 100);
}

/** The token index that run k picks at temperature t. */
export function pick(k: number, t: number): number {
  const p = odds(t);
  const d = DICE[k] ?? 0;
  let acc = 0;
  for (let i = 0; i < p.length; i++) {
    acc += p[i] ?? 0;
    if (d < acc) return i;
  }
  return p.length - 1;
}

export function runs(t: number): readonly number[] {
  return DICE.map((_, k) => pick(k, t));
}

/** How many runs the stage shows at a step: none before step 2, one at step 2, five from step 3. */
export function runsShown(step: number): number {
  if (step < 2) return 0;
  return step === 2 ? 1 : RUNS;
}

export function distinct(t: number, count: number = RUNS): number {
  return new Set(runs(t).slice(0, count)).size;
}

/** Runs that satisfy the property. */
export function passes(t: number): number {
  return runs(t).filter((i) => TOKENS[i]?.ok).length;
}

/** The property score: pass runs / runs. */
export function score(t: number): number {
  return passes(t) / RUNS;
}

export function meetsPassLine(t: number): boolean {
  return score(t) >= PASS_LINE;
}
