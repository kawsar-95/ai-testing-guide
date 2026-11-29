/**
 * The data behind the human-in-the-loop visual (components/visuals/AiHumanInTheLoopStage.tsx).
 *
 * The page's support-agent rules: a refund of 20 USD or less (order delivered) is paid by the
 * agent and logged; over 20 USD is an interrupt and a support lead approves; the words "lawyer"
 * or "complaint" escalate to a human; 2 % of closed chats go to a review queue each day.
 * On resume the node runs again, so a note written before the interrupt is written twice.
 * Example numbers (not on the page): the 200 closed chats a day, and the 60 USD slider top.
 */

export type Route = "auto" | "interrupt" | "escalate";

/** The page's limit: 20 USD or less is paid by the agent. */
export const AUTO_LIMIT = 20;
export const SLIDER_MIN = 0;
/** Example number: the top of the amount slider. */
export const SLIDER_MAX = 60;
export const DEFAULT_AMOUNT = 15;
/** The page's review share, in percent. */
export const SAMPLE_PERCENT = 2;
/** Example number: closed chats in one day. */
export const EXAMPLE_CLOSED_CHATS = 200;
export const TRIGGER_WORDS: readonly string[] = ["lawyer", "complaint"];
/** The step (0-based) where the customer uses an anger word. */
export const ESCALATE_STEP = 4;
/** The step where the bug is shown: a refund over the limit, with a write before the interrupt. */
export const BUG_STEP = 6;

/** Clamp the slider value to a whole number in range. */
export function clampAmount(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : DEFAULT_AMOUNT;
  return Math.max(SLIDER_MIN, Math.min(SLIDER_MAX, n));
}

/** The page's rule for a refund: 20 USD or less is auto, more is an interrupt. */
export function routeFor(amount: number): Route {
  return amount <= AUTO_LIMIT ? "auto" : "interrupt";
}

/** The amount the step is about: the bug step is always a refund over the limit. */
export function amountAt(step: number, amount: number): number {
  return step === BUG_STEP ? Math.max(amount, AUTO_LIMIT + 1) : amount;
}

/** The route of the request at a step. Step 0 has no route yet; the anger step escalates. */
export function routeAt(step: number, amount: number): Route | null {
  if (step <= 0) return null;
  if (step === ESCALATE_STEP) return "escalate";
  return routeFor(amountAt(step, amount));
}

/** Closed chats that go to the review queue. */
export function reviewSample(closed: number = EXAMPLE_CLOSED_CHATS): number {
  return Math.round((closed * SAMPLE_PERCENT) / 100);
}

/** Notes on the ticket: 1 if the write is after the interrupt, 2 if it is before (the node reruns). */
export function notesOnTicket(writeBeforeInterrupt: boolean): number {
  return writeBeforeInterrupt ? 2 : 1;
}

/** Notes on the ticket at a step, or null when no note is written yet. */
export function notesAt(step: number): number | null {
  if (step === BUG_STEP) return notesOnTicket(true);
  if (step === 3) return notesOnTicket(false);
  return null;
}

/** True when the lead has approved at this step (the graph resumes). */
export function approved(step: number, amount: number): boolean {
  return (step === 3 || step === BUG_STEP) && routeAt(step, amount) === "interrupt";
}
