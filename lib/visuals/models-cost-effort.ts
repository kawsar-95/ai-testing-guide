/**
 * The data behind the models-cost-effort visual (components/visuals/ModelsCostEffortStage.tsx).
 *
 * From the page: the four models, their price per MTok (input / output), the 1M-token window
 * shared by all four, the 128K-token maximum output, the Haiku 5.5 price step at 100,000 prompt
 * tokens, and the effort levels low, medium, high, xhigh, max (medium is the default).
 *
 * EXAMPLE NUMBERS (not on the page): the task sizes, the 10% output share, and the extra
 * thinking-token multiplier of each effort level. The chips and the stage take every number
 * from here.
 */

export type ModelId = "fable" | "opus" | "sonnet" | "haiku";
export const MODEL_IDS: readonly ModelId[] = ["fable", "opus", "sonnet", "haiku"];

export type Price = { input: number; output: number };

/** Price per MTok in USD, from the page. Haiku is the price for prompts up to 100,000 tokens. */
export const PRICE: Readonly<Record<ModelId, Price>> = {
  fable: { input: 8, output: 40 },
  opus: { input: 4, output: 20 },
  sonnet: { input: 2, output: 10 },
  haiku: { input: 0.1, output: 0.5 },
};

/** Haiku 5.5 price for prompts over 100,000 tokens, from the page. */
export const HAIKU_LONG_PRICE: Price = { input: 0.5, output: 2.5 };
export const HAIKU_THRESHOLD = 100_000;

export const WINDOW_TOKENS = 1_000_000;
export const MAX_OUTPUT_TOKENS = 128_000;

/** EXAMPLE: the task sizes (input plus output tokens) the slider offers. */
export const SIZES: readonly number[] = [10_000, 50_000, 100_000, 250_000, 500_000, 1_000_000];
export const DEFAULT_SIZE = 2;
/** EXAMPLE: the share of a task that is output. 10% of 1M is 100K, under the 128K maximum output. */
export const OUTPUT_SHARE = 0.1;

export type Effort = "low" | "medium" | "high" | "xhigh" | "max";
export const EFFORTS: readonly Effort[] = ["low", "medium", "high", "xhigh", "max"];
/** EXAMPLE: how much the cost grows with the thinking tokens of each level. Medium is the page's default. */
export const EFFORT_MULT: Readonly<Record<Effort, number>> = { low: 0.7, medium: 1, high: 1.4, xhigh: 1.8, max: 2.2 };

/** The effort level shown at a step (0 to 6): medium until step 5, high at 5, max at 6. */
export function effortFor(step: number): Effort {
  if (step >= 6) return "max";
  if (step >= 5) return "high";
  return "medium";
}

export function clampSize(index: unknown): number {
  const n = typeof index === "number" && Number.isFinite(index) ? Math.round(index) : DEFAULT_SIZE;
  return Math.max(0, Math.min(SIZES.length - 1, n));
}

export function tokensFor(sizeIndex: number): { total: number; input: number; output: number } {
  const total = SIZES[clampSize(sizeIndex)] ?? SIZES[DEFAULT_SIZE]!;
  const output = Math.round(total * OUTPUT_SHARE);
  return { total, input: total - output, output };
}

/** The price a model charges for this task. Only Haiku changes with the prompt size. */
export function priceFor(model: ModelId, sizeIndex: number): Price {
  if (model === "haiku" && tokensFor(sizeIndex).input > HAIKU_THRESHOLD) return HAIKU_LONG_PRICE;
  return PRICE[model];
}

/** Cost in USD: input tokens / 1M x input price + output tokens / 1M x output price (at medium effort). */
export function baseCost(model: ModelId, sizeIndex: number): number {
  const t = tokensFor(sizeIndex);
  const p = priceFor(model, sizeIndex);
  return (t.input / 1e6) * p.input + (t.output / 1e6) * p.output;
}

export function costUsd(model: ModelId, sizeIndex: number, effort: Effort = "medium"): number {
  return baseCost(model, sizeIndex) * EFFORT_MULT[effort];
}

/** The cost of a model compared with Sonnet at the same size: 4, 2, 1, and 0.05 or 0.25 for Haiku. */
export function ratioToSonnet(model: ModelId, sizeIndex: number): number {
  return Math.round((baseCost(model, sizeIndex) / baseCost("sonnet", sizeIndex)) * 100) / 100;
}

export function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${n / 1_000_000}M`;
  if (n >= 1000) return `${n / 1000}K`;
  return `${n}`;
}

export function formatUsd(v: number): string {
  if (v >= 1) return `$${v.toFixed(2)}`;
  if (v >= 0.01) return `$${v.toFixed(3)}`;
  return `$${v.toFixed(4)}`;
}

export function formatPrice(p: Price): string {
  const f = (x: number) => (x >= 1 ? `${x}` : x.toFixed(2));
  return `$${f(p.input)} / $${f(p.output)}`;
}

export function formatRatio(r: number): string {
  return `${r}×`;
}

/** Bar heights in px. The Fable bar at medium effort is FABLE_PX tall, the others keep their price ratio. */
export const FABLE_PX = 86;
export function barPx(model: ModelId, sizeIndex: number, effort: Effort = "medium"): { base: number; extra: number } {
  const unit = FABLE_PX / baseCost("fable", sizeIndex);
  const mult = EFFORT_MULT[effort];
  const medium = baseCost(model, sizeIndex) * unit;
  // Above medium the bar keeps its medium height and grows an extra part on top; below it just shrinks.
  const base = Math.max(5, Math.round(medium * Math.min(1, mult) * 100) / 100);
  const extra = mult > 1 ? Math.round(medium * (mult - 1) * 100) / 100 : 0;
  return { base, extra };
}
