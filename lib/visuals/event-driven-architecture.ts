/**
 * The data behind the event-driven architecture visual (components/visuals/EventDrivenArchitectureStage.tsx).
 *
 * The page's own example: an online exam platform publishes "exam submitted"; the grading, email
 * and report services listen; a new "certificate" service can start listening later. The page
 * says: in publish-subscribe a new subscriber does not see past events (no durable log); in event
 * streaming events go into a durable log and a client can join late and replay them.
 *
 * Numbers NOT on the page, used as examples only: 5 events before the late consumer joins, and the
 * "send the same event twice" case (the page gives it as the tutorial's own test advice).
 */

export type Mode = "pubsub" | "stream";

export const CONSUMERS = ["grading", "email", "report"] as const;
export type ConsumerId = (typeof CONSUMERS)[number];

/** Example number: events published before the late consumer (certificate) starts listening. */
export const EVENTS_BEFORE_JOIN = 5;

/** The number of steps of the visual. */
export const STEP_COUNT = 7;

export function modeOf(live: unknown): Mode {
  return live === "stream" ? "stream" : "pubsub";
}

/** Calls the producer makes for one event. Step 0 is direct calls; after that it shouts once. */
export function producerCalls(step: number): number {
  return step <= 0 ? CONSUMERS.length : 1;
}

/** How many of the 3 consumers have done their job at a step (the email service is down at step 4). */
export function consumersDone(step: number): number {
  const byStep = [3, 0, 0, 3, 2, 3, 3];
  return byStep[Math.max(0, Math.min(step, STEP_COUNT - 1))] ?? 0;
}

/** Past events the late consumer never sees: all of them in pub/sub, none with a durable log. */
export function missedByLate(mode: Mode): number {
  return mode === "pubsub" ? EVENTS_BEFORE_JOIN : 0;
}

/** Past events the late consumer reads again from the log. */
export function replayedByLate(mode: Mode): number {
  return EVENTS_BEFORE_JOIN - missedByLate(mode);
}

/** Extra effects from a second delivery of the same event (example: a consumer that is not idempotent sends 2 emails). */
export function duplicateEffects(step: number): number {
  return step >= 6 ? 1 : 0;
}

/** Emails sent for one event that arrives twice (example numbers). */
export const EMAILS_FOR_DOUBLE_EVENT = 2;
