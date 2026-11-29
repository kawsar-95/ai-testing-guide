/**
 * The data behind the "Seven issues to a reviewed PR" visual (components/visuals/CasePrReviewStage.tsx).
 *
 * Every number comes from the page content/case-study/pr-review.mdx: the acceptance criteria per
 * issue (5+7+8+5+6+4+6 = 41), 7 requirement notes, PR #8 (3 files, +82/-22), 7 review reports
 * (0 Critical, 2 Important), the blast radius of `checkCustomerLimits` (3 callers, 3 endpoints,
 * 5 pages), the three predicted test failures, and the reviewer's tools (a `tools` list of Read,
 * Grep, Glob and Bash). No number here is invented.
 */

export const ISSUES = [
  { id: "SM-H01", ac: 5 },
  { id: "SM-H02", ac: 7 },
  { id: "SM-M01", ac: 8 },
  { id: "SM-M02", ac: 5 },
  { id: "SM-L01", ac: 6 },
  { id: "SM-L02", ac: 4 },
  { id: "SM-L03", ac: 6 },
] as const;

export const ISSUE_COUNT = ISSUES.length; // 7
export const AC_TOTAL = ISSUES.reduce((sum, i) => sum + i.ac, 0); // 41
export const NOTES_TOTAL = ISSUES.length; // one requirement note per issue
export const REPORTS_TOTAL = ISSUES.length; // one review report per issue

export const PR = { number: 8, files: 3, added: 82, removed: 22 } as const;
export const FINDINGS = { critical: 0, important: 2 } as const;
export const BLAST = { callers: 3, endpoints: 3, pages: 5 } as const;
export const FAILED_TESTS = ["TC-005", "TC-006", "TC-007"] as const;

/** A `tools` list that makes the reviewer read-only (the page's advice). */
export const ALLOWLIST = ["Read", "Grep", "Glob", "Bash"] as const;

/** The steps at which each part first shows on the stage. */
export const SHOWN_AT = { notes: 1, gaps: 2, pr: 3, reviewer: 4, reports: 5, blast: 6, predictions: 7 } as const;

export function acSoFar(step: number): number {
  return step >= SHOWN_AT.notes ? AC_TOTAL : 0;
}
export function notesSoFar(step: number): number {
  return step >= SHOWN_AT.notes ? NOTES_TOTAL : 0;
}
export function reportsSoFar(step: number): number {
  return step >= SHOWN_AT.reports ? REPORTS_TOTAL : 0;
}

/**
 * Tools the reviewer has. `enforced` = false: the built-in general-purpose subagent, read-only
 * only because the prompt says so (it has every tool). true: a custom subagent with a tools list.
 */
export function toolCount(enforced: boolean): number | "all" {
  return enforced ? ALLOWLIST.length : "all";
}

export function toolLabel(enforced: boolean): string {
  return enforced ? `${ALLOWLIST.length}` : "all";
}

/** Can the reviewer edit files? Only the allowlist stops it; a prompt rule is just words. */
export function canEdit(enforced: boolean): boolean {
  return !enforced;
}
