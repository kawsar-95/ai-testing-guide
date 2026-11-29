/**
 * The data behind the Inference Economics visual (components/visuals/InferenceEconomicsStage.tsx).
 *
 * Page numbers: Claude Sonnet 5.5 list prices of 2026-10-28 (input $2, 5-minute cache write
 * $2.50, cache read $0.10, output $10 per MTok), a batch halves input and output, the cache
 * lives 5 minutes, and the triage night has 200 calls of 20,000 + 3,000 input and 1,000 output
 * tokens. Cache total $3.648 is on the page.
 * Derived, not printed on the page (example numbers): cache + batch ($1.824), the night when
 * every call finds the cache expired ($13.20), and the gap values of the slider.
 *
 * Money is counted in units of 1e-7 dollars, so every total is an exact integer.
 * A price of $x per MTok is x * 10 units per token.
 */

export const PREFIX_TOKENS = 20000;
export const LOG_TOKENS = 3000;
export const OUTPUT_TOKENS = 1000;
export const CALLS = 200;
/** The cache lifetime in minutes. A gap over this loses the cache. */
export const CACHE_MINUTES = 5;
export const GAP_MIN = 1;
export const GAP_MAX = 10;
/** The gap used by the fixed "gap over 5 min" bar. */
export const BROKEN_GAP = 6;

/** Units (1e-7 dollar) per token. */
const IN = 20;
const WRITE = 25;
const READ = 1;
const OUT = 100;
const UNITS_PER_DOLLAR = 10_000_000;

export type RowId = "plain" | "batch" | "cache" | "both" | "gap";
export const ROW_IDS: readonly RowId[] = ["plain", "batch", "cache", "both", "gap"];

/** The first step (0-based) at which each bar is on the stage. */
export const ROW_FROM: Readonly<Record<RowId, number>> = { plain: 0, batch: 2, cache: 3, both: 5, gap: 7 };

/** The bar that a step is about. */
export const ACTIVE_ROW: readonly RowId[] = ["plain", "plain", "batch", "cache", "cache", "both", "both", "gap"];

/** Steps 0 and 3 price one call, the others price the whole night. */
export function callsFor(step: number): number {
  return step === 0 || step === 3 ? 1 : CALLS;
}

export function clampGap(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : GAP_MIN;
  return Math.max(GAP_MIN, Math.min(GAP_MAX, n));
}

/** Does the cache still hold the prefix when the next call comes after `gap` minutes? */
export function cacheHolds(gap: number): boolean {
  return gap <= CACHE_MINUTES;
}

const LOG_AND_OUT = LOG_TOKENS * IN + OUTPUT_TOKENS * OUT;

export const PLAIN_CALL = (PREFIX_TOKENS + LOG_TOKENS) * IN + OUTPUT_TOKENS * OUT; // $0.056
export const WRITE_CALL = PREFIX_TOKENS * WRITE + LOG_AND_OUT; // $0.066
export const READ_CALL = PREFIX_TOKENS * READ + LOG_AND_OUT; // $0.018

const isBatch = (row: RowId) => row === "batch" || row === "both";
const usesCache = (row: RowId) => row === "cache" || row === "both" || row === "gap";

/** The gap a bar uses. The "gap" bar is fixed at 6 minutes, the others follow the slider. */
function gapOf(row: RowId, gap: number): number {
  return row === "gap" ? BROKEN_GAP : gap;
}

function half(units: number, row: RowId): number {
  return isBatch(row) ? units / 2 : units;
}

/** The price of the first call of the night. */
export function firstCall(row: RowId): number {
  return half(usesCache(row) ? WRITE_CALL : PLAIN_CALL, row);
}

/** The price of each later call. A lost cache means a write again. */
export function laterCall(row: RowId, gap: number): number {
  if (!usesCache(row)) return half(PLAIN_CALL, row);
  return half(cacheHolds(gapOf(row, gap)) ? READ_CALL : WRITE_CALL, row);
}

export function total(row: RowId, calls: number, gap: number): number {
  if (calls <= 0) return 0;
  return firstCall(row) + (calls - 1) * laterCall(row, gap);
}

/** The price one call shows on the stage: the first call when only one is priced. */
export function perCall(row: RowId, calls: number, gap: number): number {
  return calls <= 1 ? firstCall(row) : laterCall(row, gap);
}

export function dollars(units: number): number {
  return units / UNITS_PER_DOLLAR;
}

/** "$0.056", "$11.20", "$3.648": two decimals when they are enough, else three. */
export function money(units: number): string {
  const s = dollars(units).toFixed(3);
  return `$${s.endsWith("0") ? s.slice(0, -1) : s}`;
}

export type Scene = { row: RowId; calls: number; gap: number; perCall: number; total: number };

export function sceneFor(step: number, live: unknown): Scene {
  const s = Math.max(0, Math.min(step, ACTIVE_ROW.length - 1));
  const row = ACTIVE_ROW[s] ?? "plain";
  const calls = callsFor(s);
  const gap = clampGap(live);
  return { row, calls, gap, perCall: perCall(row, calls, gap), total: total(row, calls, gap) };
}

export function visibleRows(step: number): readonly RowId[] {
  return ROW_IDS.filter((r) => step >= ROW_FROM[r]);
}
