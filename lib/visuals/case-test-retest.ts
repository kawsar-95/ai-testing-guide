/**
 * The data behind the "Design, execute, fix, retest" visual (components/visuals/CaseTestRetestStage.tsx).
 *
 * Numbers from the page: PR #8 fixes issues #1 to #7; 6 charters, 6.5 h, none run; 41 acceptance
 * criteria (AC); a Basic Test and 23 cases (TC-001 to TC-023), 24 results in the report; the review
 * gate is BLOCKED and records 5 bug candidates (BC-1 to BC-5); the run gives 17 pass, 5 failed,
 * 2 not executed; PR #9 fixes TC-005, TC-006, TC-007 and TC-008 (4 of the 5 failures); TC-014 waits for
 * a business decision; the workspace has no retest report (0).
 *
 * EXAMPLE numbers: the slider. The page says PR #9 fixed 4; the slider lets the reader try 0 to 5
 * fixes, in the order of FAILED_IDS. Only 4 is a fact of the page.
 */

export const ISSUES = 7;
export const CHARTERS = 6;
export const CHARTER_HOURS = 6.5;
export const CHARTERS_RUN = 0;
export const AC_COUNT = 41;
export const CASES = 23;
/** The Basic Test plus the 23 cases: the 24 results of the report. */
export const TOTAL = 24;
export const BUG_CANDIDATES = 5;
export const PASS = 17;
export const FAILED = 5;
export const NOT_EXECUTED = 2;
/** Retest reports found in the workspace. */
export const RETEST_REPORTS = 0;
/** What PR #9 really fixed (the page). The slider starts here. */
export const DEFAULT_FIXED = 4;
export const MAX_FIXED = FAILED;

/** The failed cases, in the order that PR #9 fixes them (the page lists TC-014 last, as unfixed). */
export const FAILED_IDS: readonly string[] = ["TC-005", "TC-006", "TC-007", "TC-008", "TC-014"];
export const NOT_EXECUTED_IDS: readonly string[] = ["TC-004", "TC-015"];

export type CellState = "empty" | "pass" | "failed" | "skipped" | "fixed";
export type Cell = { id: string; state: CellState };

/** The slider value as a whole number from 0 to 5; anything else gives the page's 4. */
export function clampFixed(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_FIXED;
  return Math.max(0, Math.min(MAX_FIXED, Math.round(live)));
}

export const CASE_IDS: readonly string[] = ["Basic", ...Array.from({ length: CASES }, (_, i) => `TC-${String(i + 1).padStart(3, "0")}`)];

/** The step (0-based) where each thing appears. */
export const STEP_CHARTERS = 1;
export const STEP_CASES = 2;
export const STEP_GATE = 3;
export const STEP_RUN = 4;
export const STEP_PR9 = 5;
export const STEP_WAIT = 6;
export const STEP_RETEST = 7;

/** The 24 results at a step. Before the cases exist: none. Before the run: empty. */
export function cellsFor(step: number, fixed: number): readonly Cell[] {
  if (step < STEP_CASES) return [];
  const k = clampFixed(fixed);
  const fixedIds = step >= STEP_PR9 ? FAILED_IDS.slice(0, k) : [];
  return CASE_IDS.map((id) => {
    if (step < STEP_RUN) return { id, state: "empty" as const };
    if (fixedIds.includes(id)) return { id, state: "fixed" as const };
    if (FAILED_IDS.includes(id)) return { id, state: "failed" as const };
    if (NOT_EXECUTED_IDS.includes(id)) return { id, state: "skipped" as const };
    return { id, state: "pass" as const };
  });
}

export function countState(step: number, fixed: number, state: CellState): number {
  return cellsFor(step, fixed).filter((c) => c.state === state).length;
}

/** Failures still open: 5 until PR #9, then 5 minus the fixes. */
export function stillFailing(step: number, fixed: number): number {
  return FAILED - (step >= STEP_PR9 ? clampFixed(fixed) : 0);
}

/** Fixes that PR #9 claims at a step (0 before PR #9). */
export function fixesAt(step: number, fixed: number): number {
  return step >= STEP_PR9 ? clampFixed(fixed) : 0;
}

/** Fixes that a stored retest report proves: always 0 here. */
export function provenFixes(): number {
  return RETEST_REPORTS;
}

/** Text for the PR #9 label: which cases it fixes. */
export function fixesLabel(fixed: number): string {
  const k = clampFixed(fixed);
  if (k === 0) return "no fixes";
  const first = FAILED_IDS[0] ?? "";
  const last = FAILED_IDS[k - 1] ?? "";
  return k === 1 ? `fixes ${first}` : `fixes ${first}…${last}`;
}
