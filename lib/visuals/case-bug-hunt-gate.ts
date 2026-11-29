/**
 * The data behind the bug-hunt gate visual (components/visuals/CaseBugHuntGateStage.tsx).
 *
 * Numbers from the page (Send Money hunt, 2026-10-04): round 1 sent 6 bugs to the reviewer
 * (gate BLOCKED with 6 flagged and 0 rejected, then PASS, 6 approved). Round 2 sent 5 candidates
 * from code trace only: 4 were rejected and 1 was approved after two rounds of fixes (SM-L03).
 * The final report has 7 bugs: 2 High, 2 Medium, 3 Low. The reviewer runs 10 checks.
 *
 * Example numbers (not on the page): the "reviewer off" case. The page says the `find-bug` skill
 * does not call the reviewer, so the main session must start it. If nobody starts it, nothing
 * is checked, and we assume all 6 + 5 = 11 claims would reach the report. That 11 is an example.
 */

export const CHECKS = 10;
export const ROUND1_BUGS = 6;
export const ROUND2_CLAIMS = 5;
export const ROUND2_REJECTED = 4;
export const ROUND2_APPROVED = 1;
export const SEVERITY = { high: 2, medium: 2, low: 3 } as const;

export type Verdict = "draft" | "flagged" | "approved" | "rejected" | "unreviewed";
export type Gate = "idle" | "BLOCKED" | "PASS" | "off";

/** The gate rule from the page: PASS only when every bug is APPROVED; BLOCKED otherwise. */
export function gateFor(verdicts: readonly Verdict[]): "BLOCKED" | "PASS" {
  return verdicts.length > 0 && verdicts.every((v) => v === "approved") ? "PASS" : "BLOCKED";
}

/** Verdicts of the 6 round-1 bugs at a step (0 to 6). `review` = the reviewer is started. */
export function round1(step: number, review: boolean): readonly Verdict[] {
  const v: Verdict = step === 0 ? "draft" : !review ? "unreviewed" : step <= 1 ? "draft" : step === 2 ? "flagged" : "approved";
  return Array.from({ length: ROUND1_BUGS }, () => v);
}

/** Verdicts of the 5 round-2 claims, or an empty list before round 2 starts (step 4). */
export function round2(step: number, review: boolean): readonly Verdict[] {
  if (step < 4) return [];
  return Array.from({ length: ROUND2_CLAIMS }, (_, i): Verdict => {
    if (step === 4) return "draft";
    if (!review) return "unreviewed";
    return i < ROUND2_REJECTED ? "rejected" : "approved";
  });
}

/** The gate at a step. It waits (idle) while the reviewer is working, and is off if nobody started it. */
export function gateAt(step: number, review: boolean): Gate {
  if (!review) return "off";
  if (step === 0 || step === 1 || step === 4) return "idle";
  if (step <= 3) return gateFor(round1(step, review));
  // After the fixes the rejected claims are removed and the rest are approved.
  return gateFor([...round1(step, review), ...round2(step, review).filter((v) => v !== "rejected")]);
}

function all(step: number, review: boolean): readonly Verdict[] {
  return [...round1(step, review), ...round2(step, review)];
}
const count = (step: number, review: boolean, v: Verdict) => all(step, review).filter((x) => x === v).length;

export const flaggedCount = (step: number, review: boolean) => count(step, review, "flagged");
export const rejectedCount = (step: number, review: boolean) => count(step, review, "rejected");
export const approvedCount = (step: number, review: boolean) => count(step, review, "approved");

/** Claims in bug.md. The report is written at step 6, by the main session. */
export function inReport(step: number, review: boolean): number {
  if (step < 6) return 0;
  return review ? approvedCount(step, review) : ROUND1_BUGS + ROUND2_CLAIMS;
}

/** Claims that reached the report although the reviewer would have rejected them. */
export function wrongInReport(step: number, review: boolean): number {
  return step >= 6 && !review ? ROUND2_REJECTED : 0;
}
