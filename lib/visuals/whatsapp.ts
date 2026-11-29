/**
 * The data behind the WhatsApp visual (components/visuals/WhatsappStage.tsx).
 *
 * Numbers from the page: the phone pings every 30 s, the server closes a line that was silent
 * for 60 s, a message waits for an offline user for up to 30 days, the sent / delivered / read
 * ticks come from receipts. The animation has no times of its own: the steps only order events.
 * Chips and stage take every number from here.
 */

/** The phone sends a small ping every 30 seconds (page). */
export const PING_S = 30;
/** A line with no word for 60 seconds is treated as dead and closed (page). */
export const DEAD_S = 60;
/** An offline user's message waits on the server for up to 30 days (page). */
export const KEEP_DAYS = 30;
/** The ticks the sender can see: 1 sent, 2 delivered, 3 read. */
export const MAX_TICKS = 3;

export const LAST_STEP = 6;

/** Steps of the visual (0-based): the event that each step shows. */
export const STEP_EVENT = ["line", "send", "queue", "lookup", "deliver", "read", "silent"] as const;
export type StepEvent = (typeof STEP_EVENT)[number];

export function eventAt(step: number): StepEvent {
  return STEP_EVENT[Math.max(0, Math.min(step, LAST_STEP))] ?? "line";
}

/**
 * The ticks that A sees at a step. 1 comes from A's chat server at once (step 1). 2 needs B's
 * delivery receipt and 3 needs B's read receipt, so with B offline the sender stays at 1.
 */
export function ticks(step: number, online: boolean): number {
  if (step < 1) return 0;
  if (step < 4) return 1;
  if (!online) return 1;
  return step === 4 ? 2 : 3;
}

/** True once a push is used instead of a delivery: B is offline and the server has looked B up. */
export function pushUsed(step: number, online: boolean): boolean {
  return !online && step >= 4;
}

/** The longest a message waits for B: 0 days when B is online, up to 30 days when B is offline. */
export function waitDays(online: boolean): number {
  return online ? 0 : KEEP_DAYS;
}

/** True once the line to A has been silent for DEAD_S seconds (the last step). */
export function lineClosed(step: number): boolean {
  return step >= LAST_STEP;
}

/** Seconds of silence shown on the last step; before that the line is pinged in time. */
export function silenceS(step: number): number {
  return lineClosed(step) ? DEAD_S : 0;
}

/** True when the receiver B has been reached by a delivery receipt at this step. */
export function delivered(step: number, online: boolean): boolean {
  return ticks(step, online) >= 2;
}
