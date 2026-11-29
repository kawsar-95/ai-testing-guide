/**
 * Rules of the "three-point estimate" visual (content/fundamentals/planning.mdx).
 * From the page: E = (a + 4 × m + b) / 6 and SD = (b − a) / 6. The checkout example uses
 * a = 2, m = 4 and b = 8 days, so E = 26 / 6 = 4.33 days and SD = 1 day (range 3.33 to 5.33).
 * The syllabus example uses a = 6, m = 9, b = 18 person-hours: E = 10, SD = 2.
 * Example numbers (not on the page): the slider moves b from 5 to 12 days (12 = 3 × m).
 */

/** Best case a, in days (page: checkout example). */
export const A = 2;
/** Most likely case m, in days (page: checkout example). */
export const M = 4;
/** Worst case b the stage starts with (page: checkout example). */
export const B_DEFAULT = 8;
/** Example numbers: the slider range of b. The lowest b is one day above m. */
export const B_MIN = M + 1;
export const B_MAX = 3 * M;
/** The weights of a, m and b in the formula. */
export const WEIGHTS = [1, 4, 1] as const;
/** The divisor of both formulas. */
export const DIVISOR = 6;
/** The syllabus example, in person-hours. */
export const SYLLABUS = { a: 6, m: 9, b: 18 } as const;
/** The step where the slider matters: b exists from here on. */
export const B_STEP = 3;

export const round2 = (n: number): number => Math.round(n * 100) / 100;

/** The last step of the tour. */
export const LAST_STEP = 6;

/** Keep b a whole number inside the slider range; anything else gives the default. */
export function bFor(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return B_DEFAULT;
  return Math.min(B_MAX, Math.max(B_MIN, Math.round(live)));
}

/** a + 4 × m + b */
export const numerator = (b: number, a = A, m = M): number => a + WEIGHTS[1] * m + b;

/** E = (a + 4 × m + b) / 6, rounded to 2 decimals. */
export const estimate = (b: number, a = A, m = M): number => round2(numerator(b, a, m) / DIVISOR);

/** SD = (b − a) / 6, rounded to 2 decimals. */
export const sd = (b: number, a = A): number => round2((b - a) / DIVISOR);

/** The low end of E ± SD. */
export const rangeLow = (b: number, a = A, m = M): number => round2(numerator(b, a, m) / DIVISOR - (b - a) / DIVISOR);
/** The high end of E ± SD. */
export const rangeHigh = (b: number, a = A, m = M): number => round2(numerator(b, a, m) / DIVISOR + (b - a) / DIVISOR);

/** How many of the three estimates (a, m, b) are on the stage at a step. */
export function estimatesGiven(step: number): number {
  return Math.max(0, Math.min(3, step));
}

/** A number as text: 4.33, 1, 3.33 (no trailing zeros). */
export const fmt = (n: number): string => `${round2(n)}`;
