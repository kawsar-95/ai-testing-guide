/**
 * The data behind the cost-optimization visual (components/visuals/CostOptimizationStage.tsx).
 *
 * From the page: 10,000 requests a day, each with 3,000 input tokens (2,500 are the same
 * system prompt) and 500 output tokens, on Claude Sonnet 5.5 (input $2, output $10, cache hit
 * $0.10, per MTok). Before: $60 + $50 = $110. After caching: $2.50 + $10 + $50 = $62.50.
 * The Batch API gives 50 % off input and output tokens, and the caching prices stack with it.
 *
 * EXAMPLE NUMBERS (not on the page): the output cap of 400 tokens, the daily spend limit of
 * $40, and the idea that every request can wait for a batch (the page batches only the
 * nightly run of 2,000 stories). They show how the levers add up; they are not measured.
 */

export const REQUESTS = 10000;
export const INPUT_TOKENS = 3000;
export const OUTPUT_TOKENS = 500;
/** Input tokens that are the same system prompt in every request. */
export const SYSTEM_TOKENS = 2500;
/** USD per million tokens (MTok), Claude Sonnet 5.5. */
export const PRICE_INPUT = 2;
export const PRICE_OUTPUT = 10;
export const PRICE_CACHE_HIT = 0.1;
/** The Batch API discount: x0.5 on input and output tokens. */
export const BATCH_FACTOR = 0.5;
/** Example: a max_tokens value of 400 (not on the page). */
export const CAP_TOKENS = 400;
/** Example: our own daily spend limit in USD (not on the page). */
export const LIMIT_USD = 40;

/** The step (0-based) where each lever enters the lesson. */
export const GATE = { cache: 2, batch: 4, cap: 5, limit: 6, miss: 7 } as const;

export type Toggles = { cache: boolean; batch: boolean; cap: boolean; cached: number };
export const DEFAULT_TOGGLES: Toggles = { cache: true, batch: true, cap: true, cached: SYSTEM_TOKENS };

/** Read the control value of the stage; anything else gives the defaults. */
export function parseLive(live: unknown): Toggles {
  if (typeof live !== "object" || live === null) return DEFAULT_TOGGLES;
  const v = live as Partial<Record<keyof Toggles, unknown>>;
  const cached = typeof v.cached === "number" && Number.isFinite(v.cached) ? Math.max(0, Math.min(SYSTEM_TOKENS, Math.round(v.cached))) : SYSTEM_TOKENS;
  return {
    cache: typeof v.cache === "boolean" ? v.cache : true,
    batch: typeof v.batch === "boolean" ? v.batch : true,
    cap: typeof v.cap === "boolean" ? v.cap : true,
    cached,
  };
}

const round2 = (n: number): number => Math.round(n * 100) / 100;
/** Millions of tokens for all requests. */
const mtok = (perRequest: number): number => (REQUESTS * perRequest) / 1_000_000;

export type Bill = {
  input: number;
  cached: number;
  output: number;
  total: number;
  cachedTokens: number;
  outputTokens: number;
  batch: boolean;
  capped: boolean;
  /** Share saved against the baseline, whole percent. */
  savedPct: number;
  overLimit: boolean;
};

/** Cost in USD of one day at a step of the visual, with the toggles of the control. */
export function billAt(step: number, toggles: Toggles = DEFAULT_TOGGLES): Bill {
  const cacheOn = toggles.cache && step >= GATE.cache;
  // Step 7: the prompt prefix changes between requests, so nothing is read from the cache.
  const cachedTokens = cacheOn && step < GATE.miss ? toggles.cached : 0;
  const batch = toggles.batch && step >= GATE.batch;
  const capped = toggles.cap && step >= GATE.cap && CAP_TOKENS < OUTPUT_TOKENS;
  const outputTokens = capped ? CAP_TOKENS : OUTPUT_TOKENS;
  const f = batch ? BATCH_FACTOR : 1;
  const input = round2(mtok(INPUT_TOKENS - cachedTokens) * PRICE_INPUT * f);
  const cached = round2(mtok(cachedTokens) * PRICE_CACHE_HIT * f);
  const output = round2(mtok(outputTokens) * PRICE_OUTPUT * f);
  const total = round2(input + cached + output);
  return {
    input,
    cached,
    output,
    total,
    cachedTokens,
    outputTokens,
    batch,
    capped,
    savedPct: Math.round((1 - total / BASELINE_TOTAL) * 100),
    overLimit: step >= GATE.limit && total > LIMIT_USD,
  };
}

/** $110: 30 M input tokens at $2 plus 5 M output tokens at $10. */
export const BASELINE_TOTAL = round2(mtok(INPUT_TOKENS) * PRICE_INPUT + mtok(OUTPUT_TOKENS) * PRICE_OUTPUT);

export function usd(n: number): string {
  return `$${n.toFixed(2)}`;
}
