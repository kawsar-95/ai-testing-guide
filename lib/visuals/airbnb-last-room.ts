/**
 * Rules of "Two clicks, one last room". Page numbers: about 17 bookings (writes) a second
 * (1.5 million bookings a day), and hotels often allow 5 to 10% overbooking.
 * EXAMPLE numbers (not on the page): one room left, two users, 100 rooms for the overbooking sum.
 * The page does not give the exact locking method, so "lock" is only a simple picture.
 */

export const ROOMS_START = 1;
export const WRITES_PER_SECOND = 17;
export const BOOKINGS_PER_DAY_MILLION = 1.5;
export const OVERBOOK_MIN_PERCENT = 5;
export const OVERBOOK_MAX_PERCENT = 10;
/** Example only: a hotel with 100 rooms. */
export const EXAMPLE_ROOMS = 100;

export type Phase = "see" | "sent" | "read" | "double" | "locked" | "committed" | "frame" | "refused";
export type Status = "sees" | "sent" | "read" | "locked" | "waits" | "booked" | "check" | "soldout";

/** Whole-number sell limit with an overbooking allowance in percent. */
export function sellLimit(rooms: number, percent: number): number {
  return rooms + Math.floor((rooms * percent) / 100);
}

/** Default story: the first four steps show the problem, from step 4 on one transaction is used. */
export function txDefault(step: number): boolean {
  return step >= 4;
}

/** The switch (a boolean) wins; before the first click the step decides. */
export function effectiveTx(step: number, live: unknown): boolean {
  return typeof live === "boolean" ? live : txDefault(step);
}

const OFF: readonly Phase[] = ["see", "sent", "read", "double", "double", "double", "double", "double"];
const ON: readonly Phase[] = ["see", "sent", "locked", "committed", "frame", "locked", "refused", "refused"];

export function phaseAt(step: number, tx: boolean): Phase {
  const list = tx ? ON : OFF;
  return list[Math.max(0, Math.min(list.length - 1, step))] as Phase;
}

export type RoomState = { roomsLeft: number; bookings: number; a: Status; b: Status };

export function stateOf(phase: Phase): RoomState {
  switch (phase) {
    case "see":
      return { roomsLeft: 1, bookings: 0, a: "sees", b: "sees" };
    case "sent":
      return { roomsLeft: 1, bookings: 0, a: "sent", b: "sent" };
    case "read":
      return { roomsLeft: 1, bookings: 0, a: "read", b: "read" };
    case "double":
      // Both subtract 1 from the same count: 1 -> 0 -> -1.
      return { roomsLeft: ROOMS_START - 2, bookings: 2, a: "booked", b: "booked" };
    case "locked":
      return { roomsLeft: 1, bookings: 0, a: "locked", b: "waits" };
    case "committed":
      return { roomsLeft: 0, bookings: 1, a: "booked", b: "waits" };
    case "frame":
      return { roomsLeft: 1, bookings: 0, a: "check", b: "check" };
    case "refused":
      return { roomsLeft: 0, bookings: 1, a: "booked", b: "soldout" };
  }
}

export function stateAt(step: number, live: unknown): RoomState {
  return stateOf(phaseAt(step, effectiveTx(step, live)));
}

/** True when the room is sold twice. */
export function isDoubleSale(s: RoomState): boolean {
  return s.bookings > ROOMS_START || s.roomsLeft < 0;
}
