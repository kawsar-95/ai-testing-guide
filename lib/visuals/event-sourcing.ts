/**
 * The data behind the Event Sourcing visual (components/visuals/EventSourcingStage.tsx).
 *
 * The page teaches: CRUD keeps only the latest state; event sourcing keeps every event in an
 * append-only store; a command handler rebuilds the state by replaying the eventstream
 * (rehydration); you undo with a compensating event (ReservationCanceled compensates for
 * SeatsReserved); a snapshot is a saved copy of the state "for example after every N events"
 * and replay starts from the newest snapshot; optimistic concurrency rejects a clashing append.
 *
 * The page gives NO numbers. These are EXAMPLE numbers: a stream of 1070 events, a snapshot
 * every N events with N from 0 (off) to 200, 3 seats reserved. The chips and the stage take
 * every number from here.
 */

/** Example: how many events the long stream holds. */
export const TOTAL_EVENTS = 1070;
/** Example: the slider starts at a snapshot every 100 events. */
export const N_DEFAULT = 100;
export const N_MIN = 0;
export const N_MAX = 200;
export const N_STEP = 10;

export type EventKind = "row" | "reserved" | "canceled";

/** The events drawn one by one in the short stream (steps 0 to 3). Step 0 is the CRUD row. */
export function shortStream(step: number): readonly EventKind[] {
  if (step <= 0) return ["row"];
  if (step <= 2) return ["reserved", "reserved", "reserved"];
  if (step === 3) return ["reserved", "reserved", "reserved", "canceled"];
  return [];
}

/** Example: seats held, as the state says it. Null once the stream is long. */
export function heldSeats(step: number): number | null {
  if (step <= 2) return 3;
  if (step === 3) return 2;
  return null;
}

/** Rows (step 0) or events in the store at a step. Step 7: one append has been accepted. */
export function storedCount(step: number): number {
  if (step <= 0) return 1;
  if (step <= 2) return 3;
  if (step === 3) return 4;
  if (step >= 7) return TOTAL_EVENTS + 1;
  return TOTAL_EVENTS;
}

/** Turn the slider value into a valid N. Anything else gives the default. */
export function normaliseN(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return N_DEFAULT;
  const clamped = Math.max(N_MIN, Math.min(N_MAX, live));
  return Math.round(clamped / N_STEP) * N_STEP;
}

/** Snapshots in the long stream: one after every N events. 0 means snapshots are off. */
export function snapshotCount(n: number): number {
  return n > 0 ? Math.floor(TOTAL_EVENTS / n) : 0;
}

/** Position (event number) of the newest snapshot, or 0 when there is none. */
export function lastSnapshotPos(n: number): number {
  return snapshotCount(n) * n;
}

/** Snapshots that exist at a step. They are saved from step 5 on. */
export function snapshotsAt(step: number, n: number): number {
  return step >= 5 ? snapshotCount(n) : 0;
}

/** Events a handler replays at a step. From step 6 it starts at the newest snapshot. */
export function replayCount(step: number, n: number): number {
  if (step >= 6 && n > 0) return TOTAL_EVENTS - lastSnapshotPos(n);
  return step >= 7 ? TOTAL_EVENTS : storedCount(step);
}

/** Events a handler skips because the snapshot already holds them. */
export function skippedCount(step: number, n: number): number {
  return step >= 4 ? TOTAL_EVENTS - replayCount(step, n) : 0;
}

/** Most events a replay can need after a snapshot every N events (N - 1). */
export function worstReplay(n: number): number {
  return n > 0 ? n - 1 : TOTAL_EVENTS;
}

/** Events changed in place. Always 0: events are immutable. */
export const EVENTS_CHANGED = 0;

/**
 * Step 7: both handlers read the stream at the same length. The first append moves the stream
 * on, so the second one (expecting the old length) is rejected, then reloads and retries.
 */
export function clash(): { readAt: number; acceptedTo: number; rejected: number } {
  return { readAt: TOTAL_EVENTS, acceptedTo: TOTAL_EVENTS + 1, rejected: 1 };
}
