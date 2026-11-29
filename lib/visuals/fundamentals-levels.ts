/**
 * The data behind the test pyramid visual (components/visuals/FundamentalsLevelsStage.tsx).
 *
 * The page names the layers (unit, integration, end to end) and says: the bottom layer has
 * many small, isolated, fast tests; the top layer has only a few complex, slower ones; a higher
 * layer has less isolation and takes longer to run. The page gives NO numbers.
 * EXAMPLE NUMBERS (not from the page, not measured): 100 tests in all, 20 of them integration,
 * and a cost per test of 10 ms (unit), 500 ms (integration) and 30 s (end to end).
 * The slider moves tests between the top layer and the bottom layer. All numbers come from here.
 */

export type LayerId = "unit" | "integration" | "e2e";

/** Bottom to top, as the page lists them. */
export const LAYER_IDS: readonly LayerId[] = ["unit", "integration", "e2e"];

/** Example: how many tests the suite has. */
export const TOTAL_TESTS = 100;
/** Example: the middle layer keeps the same size while the slider moves tests top <-> bottom. */
export const INTEGRATION_TESTS = 20;
export const MIN_TOP = 5;
export const MAX_TOP = 70;
export const STEP_TOP = 5;
/** The stage starts with a pyramid: few tests at the top. */
export const DEFAULT_TOP = 10;

/** Example cost of one test, in ms. */
export const MS_PER_TEST: Readonly<Record<LayerId, number>> = { unit: 10, integration: 500, e2e: 30000 };

/** Isolation of a layer, relative (the page: a higher layer has less isolation). */
export const ISOLATION: Readonly<Record<LayerId, "high" | "mid" | "low">> = { unit: "high", integration: "mid", e2e: "low" };

export function clampTop(top: number): number {
  if (!Number.isFinite(top)) return DEFAULT_TOP;
  return Math.max(MIN_TOP, Math.min(MAX_TOP, Math.round(top)));
}

/** Tests per layer when `top` tests are end to end. They always add up to TOTAL_TESTS. */
export function counts(top: number): Readonly<Record<LayerId, number>> {
  const e2e = clampTop(top);
  return { unit: TOTAL_TESTS - INTEGRATION_TESTS - e2e, integration: INTEGRATION_TESTS, e2e };
}

export function layerMs(layer: LayerId, top: number): number {
  return counts(top)[layer] * MS_PER_TEST[layer];
}

/** The run time of the whole suite, in ms: the sum of count x time per test. */
export function totalMs(top: number): number {
  return LAYER_IDS.reduce((sum, id) => sum + layerMs(id, top), 0);
}

/** The share of the run time that the top layer takes, in whole percent. */
export function topSharePercent(top: number): number {
  return Math.round((layerMs("e2e", top) / totalMs(top)) * 100);
}

/** 10 ms, 500 ms, 30 s, 5 min 11 s. */
export function fmtMs(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  if (ms < 60000) return `${Math.round(ms / 100) / 10} s`;
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)} min ${s % 60} s`;
}

/** Text of a link pill: "70 × 10 ms = 700 ms". */
export function layerSum(layer: LayerId, top: number): string {
  return `${counts(top)[layer]} × ${fmtMs(MS_PER_TEST[layer])} = ${fmtMs(layerMs(layer, top))}`;
}
