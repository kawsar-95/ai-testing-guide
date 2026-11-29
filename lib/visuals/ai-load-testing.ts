/**
 * The data behind the AI load testing visual (components/visuals/AiLoadTestingStage.tsx).
 *
 * From the page: the Locust mix has weights 10 (short question, max_tokens 64) and 2 (long
 * question, max_tokens 800), so the long question is about one request in six; the truncation
 * check must stay under 1 percent; a fallback to a smaller model still returns a 200.
 * EXAMPLE NUMBERS (not on the page, not measured): a time to first token of 300 ms (the page's
 * own "300ms" example) and a speed of 80 tokens per second, the same for both questions.
 * Every chip and stage number comes from here.
 */

export type Kind = "short" | "long";

export const MAX_TOKENS: Readonly<Record<Kind, number>> = { short: 64, long: 800 };
/** The Locust task weights of the page. */
export const WEIGHTS: Readonly<Record<Kind, number>> = { short: 10, long: 2 };

/** Example: time to first token, in ms. The queue is not modelled, so it is the same for both kinds. */
export const TTFT_MS = 300;
/** Example: tokens per second once the first token is out. */
export const TPS = 80;
/** The page's limit: truncated answers must be under 1 percent. */
export const TRUNCATED_LIMIT_PERCENT = 1;
export const STATUS = 200;

/** Time to make the rest of the answer, in ms. */
export function generationMs(kind: Kind): number {
  return Math.round((MAX_TOKENS[kind] * 1000) / TPS);
}

export function totalMs(kind: Kind): number {
  return TTFT_MS + generationMs(kind);
}

/** The requests of a run: the weighted mix (10 short, 2 long), or only short questions (12 short). */
export function counts(mix: boolean): { short: number; long: number; all: number } {
  const all = WEIGHTS.short + WEIGHTS.long;
  return mix ? { short: WEIGHTS.short, long: WEIGHTS.long, all } : { short: all, long: 0, all };
}

/** Whole-number percent of a part. */
function pct(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

export function longRequestPercent(mix: boolean): number {
  const c = counts(mix);
  return pct(c.long, c.all);
}

export function longTokenPercent(mix: boolean): number {
  const c = counts(mix);
  return pct(c.long * MAX_TOKENS.long, c.long * MAX_TOKENS.long + c.short * MAX_TOKENS.short);
}

export function longTimePercent(mix: boolean): number {
  const c = counts(mix);
  return pct(c.long * totalMs("long"), c.long * totalMs("long") + c.short * totalMs("short"));
}

/** The fractions (0 to 1) of the share bars of the stage. */
export function longFraction(mix: boolean, what: "requests" | "tokens"): number {
  return (what === "requests" ? longRequestPercent(mix) : longTokenPercent(mix)) / 100;
}

/** Seconds as text, one decimal: 300 -> "0.3 s". */
export function seconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}

/** The order of the 12 requests in the strip of the stage: true is a long one. */
export function stripPattern(mix: boolean): readonly boolean[] {
  const long = counts(mix).long;
  const marks = [3, 9];
  return Array.from({ length: counts(mix).all }, (_, i) => long > 0 && marks.includes(i));
}
