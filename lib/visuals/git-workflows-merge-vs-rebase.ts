/**
 * The data behind the "merge or rebase" visual (components/visuals/GitWorkflowsMergeVsRebaseStage.tsx).
 *
 * The page draws one history: main has A, B, C and feature has D, E (D and E start after B).
 * A merge adds one new commit M. A rebase replays D and E as the new commits D' and E', and the
 * old D and E are abandoned. The page also says `git bisect` is a binary search, and its
 * example shows 8 commits and 3 tests. The slider range of 2 to 64 commits is an example
 * (not from the page). The chips and the stage take every number from these rules.
 */

export const MAIN_COMMITS: readonly string[] = ["A", "B", "C"];
export const FEATURE_COMMITS: readonly string[] = ["D", "E"];

/** Commits before the merge or the rebase: A, B, C, D, E. */
export function commitsBefore(): number {
  return MAIN_COMMITS.length + FEATURE_COMMITS.length;
}

/** A merge adds one new merge commit (M); D and E stay. */
export const MERGE_NEW = 1;

/** A rebase makes one new commit for each feature commit (D', E'). */
export function rebaseNew(): number {
  return FEATURE_COMMITS.length;
}

/** Commits in the log after the merge: main + feature + 1. */
export function mergeLog(): number {
  return MAIN_COMMITS.length + FEATURE_COMMITS.length + MERGE_NEW;
}

/** Commits in the log after the rebase: main + the new copies (the old D and E are abandoned). */
export function rebaseLog(): number {
  return MAIN_COMMITS.length + rebaseNew();
}

/** Example numbers (not on the page): the bisect range of the slider. */
export const MIN_RANGE = 2;
export const MAX_RANGE = 64;
export const DEFAULT_RANGE = 8;

export function normalizeRange(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DEFAULT_RANGE;
  return Math.max(MIN_RANGE, Math.min(MAX_RANGE, n));
}

/** Tests a bisect needs in the worst case: ceil(log2(n)). Each test halves the range. */
export function bisectTests(value: unknown): number {
  const n = normalizeRange(value);
  let tests = 0;
  let reach = 1;
  while (reach < n) {
    reach *= 2;
    tests++;
  }
  return tests;
}

/** The size of the range after each test (in the worst case): 64, 32, 16, 8, 4, 2, 1. */
export function rangeChain(value: unknown): readonly number[] {
  let n = normalizeRange(value);
  const chain = [n];
  while (n > 1) {
    n = Math.ceil(n / 2);
    chain.push(n);
  }
  return chain;
}

export type Probe = { index: number; bad: boolean };

/** Commits are numbered 1..n (1 = oldest). The first bad commit is one of them. */
function probesFor(n: number, target: number): Probe[] {
  const probes: Probe[] = [];
  let lo = 1;
  let hi = n;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const bad = mid >= target;
    probes.push({ index: mid, bad });
    if (bad) hi = mid;
    else lo = mid + 1;
  }
  return probes;
}

/**
 * A sample run: the first bad commit is the one that needs the most tests, nearest to three
 * quarters of the range (for 8 commits that is commit 6, as in the page's drawing).
 */
export function bisectRun(value: unknown): { firstBad: number; probes: readonly Probe[] } {
  const n = normalizeRange(value);
  let best = 1;
  let bestLen = -1;
  let bestDist = Infinity;
  const ideal = Math.round(n * 0.75);
  for (let target = 1; target <= n; target++) {
    const len = probesFor(n, target).length;
    const dist = Math.abs(target - ideal);
    if (len > bestLen || (len === bestLen && dist < bestDist)) {
      best = target;
      bestLen = len;
      bestDist = dist;
    }
  }
  return { firstBad: best, probes: probesFor(n, best) };
}

export type Scene = {
  /** The merge commit M is drawn. */
  merged: boolean;
  /** The copies D' and E' are drawn. */
  rebased: boolean;
  /** The old D and E are dimmed (abandoned). */
  orphaned: boolean;
  /** The two log summaries and the "same files" pill. */
  summary: boolean;
  /** A teammate's commit F built on the old E. */
  teammate: boolean;
  /** The bisect strip replaces the two histories. */
  bisect: boolean;
  /** The bisect strip with the commits of a rebased branch, to be tested again. */
  retest: boolean;
};

/** What the stage shows at a step (0 to 7). */
export function sceneFor(step: number): Scene {
  const s = Math.max(0, Math.min(step, 7));
  return {
    merged: s >= 1,
    rebased: s >= 2,
    orphaned: s >= 3,
    summary: s >= 4 && s <= 5,
    teammate: s === 5,
    bisect: s >= 6,
    retest: s >= 7,
  };
}
