/**
 * The data behind the test design visual (components/visuals/FoundationsTestDesignStage.tsx).
 *
 * The page (Pairwise testing section) uses four parameters: browser (3 values), operating
 * system (2), user role (3) and locale (2). They give 3 x 2 x 3 x 2 = 36 full combinations.
 * A pairwise set must cover each pair of values for any two parameters.
 *
 * From the page: the 4 parameters, the value counts 3/2/3/2, the 36 combinations, the rule
 * "each pair of values for any two parameters", and the ~97% figure (a limited study).
 *
 * EXAMPLE NUMBERS (not on the page): the size of the pairwise set. The page says a minimal set
 * is hard to find, so here a simple greedy generator builds one set. Its size is an example,
 * and it is never below the pair lower bound (product of the two largest value counts). The
 * slider (browser values 2 to 6) is also an example; the page uses 3.
 */

export type ParamId = "browser" | "os" | "role" | "locale";

export const PARAM_IDS: readonly ParamId[] = ["browser", "os", "role", "locale"];

/** The value counts of the page's example. The browser count is the one the slider changes. */
export const BASE_VALUES: Readonly<Record<ParamId, number>> = { browser: 3, os: 2, role: 3, locale: 2 };

export const BROWSER_MIN = 2;
export const BROWSER_MAX = 6;
export const BROWSER_DEFAULT = 3;

/** About 97% of failures came from one or two interacting conditions (a limited study, per the page). */
export const FAILURE_SHARE_PCT = 97;

export function clampBrowsers(n: number): number {
  if (!Number.isFinite(n)) return BROWSER_DEFAULT;
  return Math.max(BROWSER_MIN, Math.min(BROWSER_MAX, Math.round(n)));
}

/** The value count of each parameter, in PARAM_IDS order, for a number of browsers. */
export function valuesFor(browsers: number): readonly number[] {
  return [clampBrowsers(browsers), BASE_VALUES.os, BASE_VALUES.role, BASE_VALUES.locale];
}

/** The live value of the slider, with a safe default. */
export function browsersFromLive(live: unknown): number {
  return typeof live === "number" ? clampBrowsers(live) : BROWSER_DEFAULT;
}

export function totalValues(values: readonly number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

/** All combinations: the product of the value counts. */
export function allCombinations(values: readonly number[]): number {
  return values.reduce((a, b) => a * b, 1);
}

/** The formula as text, for example "3 x 2 x 3 x 2 = 36". */
export function formula(values: readonly number[]): string {
  return `${values.join("×")} = ${allCombinations(values)}`;
}

/** Pairs of values for any two parameters: the sum of v_i * v_j over every pair of parameters. */
export function pairCount(values: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < values.length; i++) for (let j = i + 1; j < values.length; j++) sum += (values[i] ?? 0) * (values[j] ?? 0);
  return sum;
}

/** How many pairs of values one test case covers: one for each pair of parameters. */
export function pairsPerCase(values: readonly number[]): number {
  return (values.length * (values.length - 1)) / 2;
}

/** A pairwise set can never be smaller than the product of the two largest value counts. */
export function pairLowerBound(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => b - a);
  return (sorted[0] ?? 0) * (sorted[1] ?? 0);
}

export type TestCase = readonly number[];

function allCases(values: readonly number[]): TestCase[] {
  let cases: number[][] = [[]];
  for (const v of values) {
    const next: number[][] = [];
    for (const c of cases) for (let k = 0; k < v; k++) next.push([...c, k]);
    cases = next;
  }
  return cases;
}

function pairKeys(c: TestCase): string[] {
  const keys: string[] = [];
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) keys.push(`${i}:${c[i]}|${j}:${c[j]}`);
  return keys;
}

const cache = new Map<string, readonly TestCase[]>();

/** EXAMPLE: a greedy generator. Each round it takes the case that covers the most new pairs. */
export function pairwiseSet(values: readonly number[]): readonly TestCase[] {
  const id = values.join(",");
  const hit = cache.get(id);
  if (hit) return hit;
  const candidates = allCases(values);
  const uncovered = new Set<string>();
  for (const c of candidates) for (const k of pairKeys(c)) uncovered.add(k);
  const chosen: TestCase[] = [];
  while (uncovered.size > 0) {
    let best: TestCase | null = null;
    let bestGain = 0;
    for (const c of candidates) {
      const gain = pairKeys(c).filter((k) => uncovered.has(k)).length;
      if (gain > bestGain) {
        best = c;
        bestGain = gain;
      }
    }
    if (!best) break;
    chosen.push(best);
    for (const k of pairKeys(best)) uncovered.delete(k);
  }
  cache.set(id, chosen);
  return chosen;
}

/** The number of different pairs of values that the cases cover. */
export function coveredPairs(cases: readonly TestCase[]): number {
  const seen = new Set<string>();
  for (const c of cases) for (const k of pairKeys(c)) seen.add(k);
  return seen.size;
}

/** The size of the example pairwise set. */
export function pairwiseSize(values: readonly number[]): number {
  return pairwiseSet(values).length;
}

/** Pair coverage of the example set, in percent. By construction it is 100. */
export function pairCoveragePct(values: readonly number[]): number {
  return Math.round((coveredPairs(pairwiseSet(values)) / pairCount(values)) * 100);
}

/** How much smaller the pairwise set is than all combinations, in percent. */
export function reductionPct(values: readonly number[]): number {
  return Math.round((1 - pairwiseSize(values) / allCombinations(values)) * 100);
}

/** The stage shows more of the numbers as the steps go on. */
export function showsFull(step: number): boolean {
  return step >= 1;
}
export function showsPairs(step: number): boolean {
  return step >= 2;
}
export function showsSet(step: number): boolean {
  return step >= 3;
}
export function showsCompare(step: number): boolean {
  return step >= 4;
}
