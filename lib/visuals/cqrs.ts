/**
 * The data behind the CQRS visual (components/visuals/CqrsStage.tsx).
 *
 * From the page: a command updates data, a query gets data. With one data store both models share
 * a database; with two stores the write model publishes an event and the read model uses it to
 * refresh its view. The delay between the two stores is eventual consistency: a reader can get
 * stale data. A duplicate event does no harm when the read-model consumer is idempotent.
 *
 * EXAMPLE NUMBERS (not on the page): the event delay (0 to 2000 ms, starts at 1200 ms), the moment
 * of the read (800 ms after the write), and 2 copies of the event. They show the idea only.
 */

/** The room before and after the command "Book hotel room" (the page's own example command). */
export const BEFORE = "free";
export const AFTER = "booked";

/** Example: the slider range of the event delay, in ms. */
export const LAG_MIN = 0;
export const LAG_MAX = 2000;
export const LAG_STEP = 100;
export const LAG_DEFAULT = 1200;
/** Example: the reader asks this many ms after the write. */
export const READ_AT_MS = 800;
/** Example: the broker delivers the same event this many times. */
export const EVENT_COPIES = 2;

/** Turn the value of the slider (`live`) into a delay in ms; anything else gives the default. */
export function lagFrom(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return LAG_DEFAULT;
  const clamped = Math.max(LAG_MIN, Math.min(LAG_MAX, live));
  return Math.round(clamped / LAG_STEP) * LAG_STEP;
}

/** A read is stale when it comes before the event has refreshed the read store. */
export function isStale(lag: number, readAt: number = READ_AT_MS): boolean {
  return readAt < lag;
}

/** The value a reader sees at the time of the read. */
export function readSees(lag: number, readAt: number = READ_AT_MS): string {
  return isStale(lag, readAt) ? BEFORE : AFTER;
}

/** After a write, a reader can get old data for this long (ms): the delay itself. */
export function staleWindowMs(lag: number): number {
  return lag;
}

/** Models: one until the split (step 1), then a write model and a read model. */
export function modelsAt(step: number): number {
  return step < 1 ? 1 : 2;
}

/** Stores: one database until step 2, then a write store and a read store. */
export function storesAt(step: number): number {
  return step < 2 ? 1 : 2;
}

/** The value in the write store: changed by the command at step 3. */
export function writeStoreValue(step: number): string {
  return step >= 3 ? AFTER : BEFORE;
}

/** The value in the read store (the materialized view) at a step. At step 6 the reader looks early. */
export function readStoreValue(step: number, lag: number): string {
  if (step < 5) return BEFORE;
  if (step === 6) return readSees(lag);
  return AFTER;
}

/** Copies of the event that arrive, and how many change the view (idempotent consumer). */
export function eventsReceived(step: number): number {
  if (step < 4) return 0;
  return step >= 7 ? EVENT_COPIES : 1;
}

export function eventsApplied(step: number): number {
  return step >= 5 ? 1 : 0;
}
