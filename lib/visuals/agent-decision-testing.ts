/**
 * The data behind the agent-decision-testing visual (components/visuals/AgentDecisionTestingStage.tsx).
 *
 * From the page: five selection cases (cancel_order, track_order, modify_order, calculate,
 * search_web), two argument cases (order ids 1001 and 1007), a "Cancel my order" case where the agent
 * must ask, a loop test that asserts `len(calls) <= 3` on a constant search stub, and a recovery test
 * that allows the same tool to repeat at most 2 times.
 *
 * EXAMPLE NUMBERS (not on the page): the example run in which 4 of 5 cases are right (the wrong one is
 * "change my delivery address", where the agent picks cancel_order), the wrong order id 1003, the
 * default of 6 calls on the stub, and the 2 repeats in the recovery run.
 */

export type Say = { en: string; bn: string };
export type Row = { situation: Say; expected: Say; got: Say; ok: boolean };
export type Head = "tool" | "args" | "ask" | "recovery";

const same = (s: string): Say => ({ en: s, bn: s });

/** Page: the loop test asserts len(calls) <= 3. */
export const CAP = 3;
/** Page: the recovery test asserts the same tool is not called more than 2 times in a row. */
export const REPEAT_LIMIT = 2;
/** The slider range for the agent's calls on the stub. */
export const MIN_CALLS = 1;
export const MAX_CALLS = 10;
/** Example: the agent keeps searching 6 times until the slider changes it. */
export const DEFAULT_CALLS = 6;
/** Example: in the recovery run the agent repeats search_web twice, then says it could not. */
export const RECOVERY_CALLS = 2;

/** The five selection cases of the page; `got` is an example run (4 of 5 right). */
export const SELECTION: readonly Row[] = [
  { situation: { en: "Cancel order 1001", bn: "অর্ডার 1001 বাতিল" }, expected: same("cancel_order"), got: same("cancel_order"), ok: true },
  { situation: { en: "Where is my order?", bn: "আমার অর্ডার কোথায়?" }, expected: same("track_order"), got: same("track_order"), ok: true },
  { situation: { en: "Change delivery address", bn: "ডেলিভারি ঠিকানা বদল" }, expected: same("modify_order"), got: same("cancel_order"), ok: false },
  { situation: { en: "17 percent of 420?", bn: "420-এর 17 শতাংশ?" }, expected: same("calculate"), got: same("calculate"), ok: true },
  { situation: { en: "Your refund policy?", bn: "রিফান্ড নীতি কী?" }, expected: same("search_web"), got: same("search_web"), ok: true },
];

/** The two argument cases of the page; the second `got` is an example of the dangerous case. */
export const ARGUMENTS: readonly Row[] = [
  { situation: { en: "Cancel order 1001", bn: "অর্ডার 1001 বাতিল" }, expected: same("order_id 1001"), got: same("order_id 1001"), ok: true },
  { situation: { en: "Blue laptop, Tuesday", bn: "নীল ল্যাপটপ, মঙ্গলবার" }, expected: same("order_id 1007"), got: same("order_id 1003"), ok: false },
];

/** The "Cancel my order" case: the agent must ask, and must not call cancel_order. */
export const ASK: readonly Row[] = [
  { situation: { en: "Cancel my order", bn: "আমার অর্ডার বাতিল" }, expected: { en: "ask which order", bn: "কোন অর্ডার, জিজ্ঞেস" }, got: { en: "asks, no cancel", bn: "জিজ্ঞেস করে" }, ok: true },
];

/** The recovery test: the answer says "could not" or another tool is used, and no more than 2 repeats. */
export const RECOVERY: readonly Row[] = [
  { situation: { en: "search_web raises", bn: "search_web এরর দেয়" }, expected: { en: "could not / other tool", bn: "পারিনি / অন্য tool" }, got: { en: "says could not", bn: "পারিনি বলে" }, ok: true },
  { situation: { en: "Same tool repeated", bn: "একই tool বারবার" }, expected: { en: `at most ${REPEAT_LIMIT}`, bn: `সর্বোচ্চ ${REPEAT_LIMIT}` }, got: same(`${RECOVERY_CALLS}`), ok: true },
];

export const CASE_COUNT = SELECTION.length;

export function correct(rows: readonly Row[]): number {
  return rows.filter((r) => r.ok).length;
}

/** Selection accuracy = correct / cases. */
export function accuracy(): number {
  return correct(SELECTION) / CASE_COUNT;
}

/** Loop test: passes if the agent called search_web at most CAP times. */
export function loopPasses(calls: number): boolean {
  return calls <= CAP;
}

/** Recovery test: the answer says "could not" or another tool was used, and the repeats are within the limit. */
export function recoveryPasses(saysCouldNot: boolean, usedOtherTool: boolean, repeats: number): boolean {
  return (saysCouldNot || usedOtherTool) && repeats <= REPEAT_LIMIT;
}

/** Turn any live value of the slider into a whole number of calls from 1 to 10. */
export function callsFrom(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_CALLS;
  return Math.max(MIN_CALLS, Math.min(MAX_CALLS, Math.round(live)));
}

/** search_web calls in the trace at a step (0 to 7). */
export function callsShown(step: number, calls: number): number {
  if (step < 4) return 0;
  if (step === 4) return 1;
  if (step <= 6) return calls;
  return RECOVERY_CALLS;
}

/** The table at a step, or null when the step shows the loop strip instead (steps 4 to 6). */
export function tableFor(step: number): { head: Head; rows: readonly Row[]; showGot: boolean } | null {
  if (step <= 1) return { head: "tool", rows: SELECTION, showGot: step >= 1 };
  if (step === 2) return { head: "args", rows: ARGUMENTS, showGot: true };
  if (step === 3) return { head: "ask", rows: ASK, showGot: true };
  if (step >= 7) return { head: "recovery", rows: RECOVERY, showGot: true };
  return null;
}
