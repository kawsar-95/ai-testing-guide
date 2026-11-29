/**
 * The data behind the model-routing visual (components/visuals/AiModelRoutingStage.tsx).
 *
 * From the page: 50,000 questions a day; Opus 5.5 costs $4 / $20 and Haiku 5.5 from $0.10 / $0.50
 * per million tokens (input / output). EXAMPLE numbers, not on the page: 1,000 input and 300 output
 * tokens for each question; the cheap model fails the check on 10 % of easy questions and on 40 %
 * of hard ones; a failed answer is sent again to Opus, which solves it. Costs are in micro-dollars
 * (1 / 1,000,000 of a dollar) so that the sums stay whole.
 */

export const QUESTIONS_PER_DAY = 50000;
/** Price in dollars for one million tokens: [input, output]. */
export const OPUS_PRICE = [4, 20] as const;
export const HAIKU_PRICE = [0.1, 0.5] as const;
/** Example tokens for one question. */
export const TOKENS_IN = 1000;
export const TOKENS_OUT = 300;
/** Example share of cheap answers that fail the check. */
export const EASY_FAIL_PCT = 10;
export const HARD_FAIL_PCT = 40;
export const DEFAULT_SHARE = 80;
/** First step at which the router sends work to Haiku. */
export const ROUTED_FROM = 2;
/** First step with the cascade (check, then Opus). */
export const CASCADE_FROM = 4;
/** The step that prices the hard cases. */
export const HARD_STEP = 6;

/** Cost in micro-dollars of one question on a model. */
function microFor(price: readonly [number, number]): number {
  return Math.round(TOKENS_IN * price[0] + TOKENS_OUT * price[1]);
}
export const OPUS_MICRO = microFor(OPUS_PRICE); // 10000 = $0.01
export const HAIKU_MICRO = microFor(HAIKU_PRICE); // 250 = $0.00025

export function clampShare(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_SHARE;
  return Math.max(0, Math.min(100, Math.round(live)));
}

export type Scene = {
  /** Share of questions that go to Haiku at this step (0 before the router sends any). */
  share: number;
  cascade: boolean;
  failPct: number;
  /** Cost of the whole day in micro-dollars. */
  dayMicro: number;
  /** Dollars a day, rounded to whole dollars. */
  dayUsd: number;
  solved: number;
  /** Micro-dollars to solve one question. */
  perSolvedMicro: number;
};

export function sceneFor(step: number, live: unknown): Scene {
  const share = step >= ROUTED_FROM ? clampShare(live) : 0;
  const cascade = step >= CASCADE_FROM;
  const failPct = step >= HARD_STEP ? HARD_FAIL_PCT : EASY_FAIL_PCT;
  // Per 100 questions: `share` go to Haiku; on a cascade each failed one also costs an Opus answer.
  const cheapMicro = share * (HAIKU_MICRO + (cascade ? (failPct * OPUS_MICRO) / 100 : 0));
  const dayMicro = (QUESTIONS_PER_DAY * (cheapMicro + (100 - share) * OPUS_MICRO)) / 100;
  // Without the check a failed cheap answer goes out unsolved; with it, Opus solves it.
  const solved = Math.round((QUESTIONS_PER_DAY * (10000 - (cascade ? 0 : share * failPct))) / 10000);
  return { share, cascade, failPct, dayMicro, dayUsd: Math.round(dayMicro / 1e6), solved, perSolvedMicro: dayMicro / solved };
}

/** Dollars with 4 decimals, from micro-dollars: 10000 -> "$0.0100". */
export function usd4(micro: number): string {
  return `$${(micro / 1e6).toFixed(4)}`;
}

/** Cost per solved question if everything goes to Opus. */
export const OPUS_ONLY_PER_SOLVED = OPUS_MICRO;

/** Cost per solved question when the cheap model gets every question, on easy or hard cases (cascade on). */
export function allCheapPerSolved(failPct: number): number {
  return HAIKU_MICRO + (failPct * OPUS_MICRO) / 100;
}
