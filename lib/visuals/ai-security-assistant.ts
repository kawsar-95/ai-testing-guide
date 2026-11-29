/**
 * Rules of the "the assistant proposes, you prove" visual. Pure data, no JSX.
 *
 * The page gives no counts for a report. These are EXAMPLE NUMBERS (shown as such in the
 * captions): the assistant makes 5 claims, and claim 3 is invented (a hallucination).
 * The page's facts: the AI proposes and the tester proves; every finding in a report is
 * reproduced by hand first; no prompt holds a secret (target: none); untrusted content
 * can carry a hidden instruction, so commands are reviewed before they are approved.
 */

export const STEP_COUNT = 8;
/** Example number: how many claims the assistant makes. */
export const CLAIMS = 5;
/** Example number: how many of them are invented. */
export const INVENTED = 1;
/** Example: the third claim (index 2) is the invented one. */
export const INVENTED_INDEX = 2;
/** The page's target: no secret goes into a prompt. */
export const SECRETS_SENT = 0;

export type ClaimState = "none" | "proposed" | "proven" | "dropped" | "unproven" | "false-in-report";

/** `verify` true = the tester reproduces every claim; false = the tester trusts the assistant. */
export function asVerify(live: unknown): boolean {
  return typeof live === "boolean" ? live : true;
}

/** Claims the assistant has made so far (from step 1). */
export function claimsMade(step: number): number {
  return step >= 1 ? CLAIMS : 0;
}

/** The state of each claim at this step. */
export function claimStates(step: number, verify: boolean): ClaimState[] {
  return Array.from({ length: CLAIMS }, (_, i): ClaimState => {
    if (step < 1) return "none";
    const invented = i === INVENTED_INDEX;
    if (step === 1) return "proposed";
    if (verify) return invented ? "dropped" : "proven";
    if (step === 2) return "proposed";
    return invented ? "false-in-report" : "unproven";
  });
}

/** Claims the tester has reproduced by hand. */
export function provenCount(step: number, verify: boolean): number {
  return claimStates(step, verify).filter((s) => s === "proven").length;
}

/** Claims that went into the report (from step 3). */
export function reportCount(step: number, verify: boolean): number {
  if (step < 3) return 0;
  return verify ? CLAIMS - INVENTED : CLAIMS;
}

/** Invented claims that sit in the report. */
export function falseInReport(step: number, verify: boolean): number {
  return claimStates(step, verify).filter((s) => s === "false-in-report").length;
}

/** Commands from untrusted text that run without the tester's review (step 7 on). */
export function unseenCommands(step: number, verify: boolean): number {
  return step >= 7 && !verify ? 1 : 0;
}

/** True when the retest of the fix happens (step 5 on, only when the tester verifies). */
export function retested(step: number, verify: boolean): boolean {
  return step >= 5 && verify;
}
