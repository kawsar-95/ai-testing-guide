/**
 * The data behind the fine-tune vs base visual (components/visuals/FinetuneVsBaseStage.tsx).
 *
 * From the page (report table): target-task 0.72 -> 0.94 (+0.22) and general-reasoning
 * 0.81 -> 0.74 (-0.07), shown here as points out of 100. Tokens per query: 1,100 base and
 * 1,150 fine-tuned. The page leaves the price as $X and $Y.
 *
 * EXAMPLE NUMBERS (not on the page): the prices ($2.00 and $2.80 per 1M tokens), the case
 * counts (100 general cases, 11 regressed, 4 gained, so 81 -> 74 passed), the 20 format cases,
 * and the rule that 1 extra dollar per 1k queries costs 4 points (25 cents = 1 point).
 * Scores are whole points and money is whole cents, so every number is exact.
 */

export type Model = "base" | "tuned";
export type Dataset = "target" | "general";

/** Score in points (0-100) per model and dataset. Page values. */
export const SCORE: Readonly<Record<Model, Readonly<Record<Dataset, number>>>> = {
  base: { target: 72, general: 81 },
  tuned: { target: 94, general: 74 },
};

export const TOKENS_PER_QUERY: Readonly<Record<Model, number>> = { base: 1100, tuned: 1150 };
/** Example price in cents per 1M tokens. */
export const PRICE_CENTS_PER_M: Readonly<Record<Model, number>> = { base: 200, tuned: 280 };

/** Example general cases: base passed 81 of 100; 11 of those fail on the tuned model, 4 new passes. */
export const GENERAL_CASES = 100;
export const REGRESSED = 11;
export const GAINED = 4;
export const FORMAT_CASES = 20;
export const FORMAT_PASSED = 20;
/** Example: cents of extra cost per 1k queries that count as one point. */
export const CENTS_PER_POINT = 25;

export const DEFAULT_WEIGHT = 50;

export function clampWeight(w: unknown): number {
  const n = typeof w === "number" && Number.isFinite(w) ? Math.round(w) : DEFAULT_WEIGHT;
  return Math.max(0, Math.min(100, n));
}

export function delta(dataset: Dataset): number {
  return SCORE.tuned[dataset] - SCORE.base[dataset];
}

/** Base passes minus tuned passes of the general set: the net change is gained minus regressed. */
export function passed(model: Model): number {
  return model === "base" ? Math.round((SCORE.base.general * GENERAL_CASES) / 100) : Math.round((SCORE.tuned.general * GENERAL_CASES) / 100);
}

/** Cents per 1k queries: tokens * 1000 queries * price per 1M tokens / 1M, in cents. Whole cents. */
export function costCentsPer1k(model: Model): number {
  return Math.round((TOKENS_PER_QUERY[model] * PRICE_CENTS_PER_M[model]) / 1000);
}

export function extraCostCents(): number {
  return costCentsPer1k("tuned") - costCentsPer1k("base");
}

/** The cost as points, in hundredths. */
export function costPenaltyHundredths(): number {
  return Math.round((extraCostCents() * 100) / CENTS_PER_POINT);
}

/** The delta weighted by how much general capability matters (w = 0..100), in hundredths of a point. */
export function weightedDeltaHundredths(w: number): number {
  const g = clampWeight(w);
  return (100 - g) * delta("target") + g * delta("general");
}

/** Gain minus loss minus cost, in hundredths of a point. */
export function netHundredths(w: number): number {
  return weightedDeltaHundredths(w) - costPenaltyHundredths();
}

export function worthIt(w: number): boolean {
  return netHundredths(w) > 0;
}

/** The highest weight on general capability for which the fine-tune is still worth it. */
export function breakEvenWeight(): number {
  let best = -1;
  for (let w = 0; w <= 100; w++) if (worthIt(w)) best = w;
  return best;
}

/** "+3.4" or "-5.3" from hundredths. */
export function signed(hundredths: number): string {
  const v = Math.round(hundredths / 10) / 10;
  if (v === 0) return "0.0";
  return `${v > 0 ? "+" : "-"}${Math.abs(v).toFixed(1)}`;
}

export function signedInt(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}

export function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** What the stage shows at a step (0 to 6). */
export function shows(step: number) {
  return {
    target: step >= 1,
    general: step >= 2,
    regressions: step >= 3,
    format: step >= 4,
    cost: step >= 5,
    verdict: step >= 6,
  };
}
