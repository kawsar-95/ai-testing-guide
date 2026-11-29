/**
 * The data behind the black-box visual (components/visuals/FundamentalsBlackBoxStage.tsx).
 *
 * The page uses a field that accepts a whole-number age from 18 to 100. Equivalence partitioning
 * gives 3 partitions with the test values 10, 50 and 120. Boundary value analysis finds 4 boundary
 * values (17, 18, 100, 101); 2-value BVA tests those 4, 3-value BVA tests 8 values. The page also
 * has the syllabus bug: "if (x <= 10)" coded as "if (x = 10)". All numbers come from the page.
 */

export const MIN = 18;
export const MAX = 100;

/** The version of boundary value analysis the switch selects. */
export type Mode = "two" | "three";

/** The test values of equivalence partitioning, one for each partition (the page's working). */
export const EP_TESTS: readonly number[] = [10, 50, 120];

/** The partition of a value: 0 = 17 or less, 1 = 18 to 100, 2 = 101 or more. */
export function partitionOf(v: number): 0 | 1 | 2 {
  return v < MIN ? 0 : v <= MAX ? 1 : 2;
}

export const PARTITION_COUNT = 3;

export function isValid(v: number): boolean {
  return v >= MIN && v <= MAX;
}

/** Maximum of the first partition, minimum and maximum of the second, minimum of the third. */
export const BOUNDARIES: readonly number[] = [MIN - 1, MIN, MAX, MAX + 1];

/** The values the stage draws on the number line. */
export const LINE_VALUES: readonly number[] = [16, 17, 18, 19, 99, 100, 101, 102];

function unique(values: readonly number[]): number[] {
  return [...new Set(values)].sort((a, b) => a - b);
}

/** 2-value BVA: a boundary and its closest neighbour in the adjacent partition. */
export function twoValueSet(): readonly number[] {
  return unique(BOUNDARIES.flatMap((b) => (partitionOf(b + 1) !== partitionOf(b) ? [b, b + 1] : [b - 1, b])));
}

/** 3-value BVA: a boundary and both of its neighbours. */
export function threeValueSet(): readonly number[] {
  return unique(BOUNDARIES.flatMap((b) => [b - 1, b, b + 1]));
}

export function bvaValues(mode: Mode): readonly number[] {
  return mode === "three" ? threeValueSet() : twoValueSet();
}

/** Coverage of the 3-value items (the 8 values) by the test set of a mode. */
export function bvaCoverage(mode: Mode): { hit: number; total: number; percent: number } {
  const all = threeValueSet();
  const set = bvaValues(mode);
  const hit = all.filter((v) => set.includes(v)).length;
  return { hit, total: all.length, percent: Math.round((hit / all.length) * 1000) / 10 };
}

/** The syllabus bug: the spec says x <= 10, the code says x = 10. */
export const BUG_LIMIT = 10;
export function specSaysYes(x: number): boolean {
  return x <= BUG_LIMIT;
}
export function codeSaysYes(x: number): boolean {
  return x === BUG_LIMIT;
}
export const BUG_VALUES: readonly number[] = [9, 10, 11];

/** The test data around the boundary 10: 2-value uses 10 and 11, 3-value adds 9. */
export function bugTests(mode: Mode): readonly number[] {
  return mode === "three" ? [9, 10, 11] : [10, 11];
}

export function failingTests(mode: Mode): readonly number[] {
  return bugTests(mode).filter((x) => specSaysYes(x) !== codeSaysYes(x));
}

export function bugCaught(mode: Mode): boolean {
  return failingTests(mode).length > 0;
}

/** The values on the number line at a step of the visual (0 to 6). */
export function lineValues(step: number): readonly number[] {
  return step >= 6 ? BUG_VALUES : LINE_VALUES;
}

/** The values with a test run at a step. */
export function runValues(step: number, mode: Mode): readonly number[] {
  if (step === 4 || step === 5) return bvaValues(mode);
  if (step >= 6) return bugTests(mode);
  return [];
}

export function parseMode(live: unknown): Mode {
  return live === "three" ? "three" : "two";
}
