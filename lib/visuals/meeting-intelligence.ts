/**
 * The data behind the Meeting Intelligence visual (components/visuals/MeetingIntelligenceStage.tsx).
 *
 * The page teaches this flow: meeting audio, a notetaker bot, a transcript, an AI summary. It warns
 * that "a summary can drop a condition such as 'only for admin users'", so check each rule against
 * the transcript before it goes into a test case.
 *
 * EXAMPLE NUMBERS (not on the page): the meeting has 5 rule sentences, the summary keeps 4, so the
 * gap is 5 - 4 = 1. The bug ID "BUG-142" and the decision "fix now" are also examples. The page
 * only says that a decision is fix now, defer, or reject.
 */

/** Rule sentences ("must", "should", "only if", "never") in the transcript. Example number. */
export const TRANSCRIPT_RULES = 5;
/** Rules the AI summary keeps. Example number. */
export const SUMMARY_RULES = 4;
/** The condition the summary drops, from the page's "Common mistakes". */
export const DROPPED_RULE = "only for admin users";
/** An example bug ID that the tester searches for in the transcript. */
export const BUG_ID = "BUG-142";
/** An example decision that moves into the ticket. */
export const DECISION = "fix now";

export const LAST_STEP = 6;

/** Rules in the transcript at a step (the transcript exists from step 2). */
export function transcriptRules(step: number): number {
  return step >= 2 ? TRANSCRIPT_RULES : 0;
}

/** Rules the summary keeps at a step (the summary exists from step 3). */
export function summaryRules(step: number): number {
  return step >= 3 ? SUMMARY_RULES : 0;
}

/**
 * Rules in the test cases at the last step. `checked` is the switch:
 * false = trust the summary, true = check against the transcript.
 */
export function testRules(step: number, checked: boolean): number {
  if (step < LAST_STEP) return 0;
  return checked ? TRANSCRIPT_RULES : SUMMARY_RULES;
}

/** Transcript rules minus the rules in the newest output (the summary, then the test cases). */
export function gap(step: number, checked: boolean): number {
  if (step < 3) return 0;
  const newest = step >= LAST_STEP ? testRules(step, checked) : summaryRules(step);
  return transcriptRules(step) - newest;
}

/** Does the test keep the dropped admin-only rule at this step with this switch? */
export function testKeepsAdminRule(step: number, checked: boolean): boolean {
  return step >= LAST_STEP && checked;
}
