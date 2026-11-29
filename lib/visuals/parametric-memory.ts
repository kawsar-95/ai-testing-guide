/**
 * The data behind the parametric-memory visual (components/visuals/ParametricMemoryStage.tsx).
 *
 * From the page: the weights come from training; they are fixed while the agent works; a
 * release after the knowledge cutoff was never seen; a model with no docs answers from its
 * weights; with docs in the prompt the answer comes from text a tester can check.
 * EXAMPLE NUMBERS (not on the page): the three dates, and the old and new API names.
 */

export type Source = "weights" | "docs";

/** Example dates, as year, month, day. */
export const CUTOFF = { y: 2025, m: 3, d: 1 } as const;
export const RELEASE = { y: 2025, m: 9, d: 15 } as const;
export const TODAY = { y: 2026, m: 11, d: 29 } as const;

type Ymd = { y: number; m: number; d: number };

export function isoDate(v: Ymd): string {
  return `${v.y}-${String(v.m).padStart(2, "0")}-${String(v.d).padStart(2, "0")}`;
}

export function daysBetween(a: Ymd, b: Ymd): number {
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
}

export const DAYS_SINCE_CUTOFF = daysBetween(CUTOFF, TODAY);
export const DAYS_SINCE_RELEASE = daysBetween(RELEASE, TODAY);

/** The release is dated after the cutoff, so the weights cannot hold it. */
export const RELEASE_IN_WEIGHTS = RELEASE.y * 372 + RELEASE.m * 31 + RELEASE.d <= CUTOFF.y * 372 + CUTOFF.m * 31 + CUTOFF.d;

/** Facts the weights gained after the cutoff. The weights are fixed after training. */
export function factsAfterCutoff(): number {
  return RELEASE_IN_WEIGHTS ? 1 : 0;
}

/** The step (0-based) at which the question is asked. */
export const ASK_STEP = 3;

/** The answer is asked at step 3 and seen from step 4. */
export function hasAnswer(step: number): boolean {
  return step > ASK_STEP;
}

/** Where the answer comes from: the docs if they are given, else the weights. */
export function sourceFor(docs: boolean): Source {
  return docs ? "docs" : "weights";
}

export function apiFor(docs: boolean): "v1" | "v2" {
  return docs ? "v2" : "v1";
}

export function isCorrect(docs: boolean): boolean {
  return apiFor(docs) === "v2";
}

/** Can a tester check where the answer came from? Only when it comes from docs. */
export function checkable(docs: boolean): boolean {
  return sourceFor(docs) === "docs";
}
