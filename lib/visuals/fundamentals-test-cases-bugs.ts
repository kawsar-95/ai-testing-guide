/**
 * Rules of the bug life cycle visual. The states and the moves between them are the ones in the
 * page's diagram (notes version): New to Open to Fixed to Retest to Closed; New can go to
 * Rejected; Open can go to Deferred; a failed retest goes to Reopen and then back to Fixed.
 * The counts are EXAMPLE NUMBERS (not on the page): one example bug, and the number of
 * retest runs it has had.
 */

export type StateId = "new" | "open" | "fixed" | "retest" | "closed" | "rejected" | "deferred" | "reopen";

export const STATE_IDS: readonly StateId[] = ["new", "open", "fixed", "retest", "closed", "rejected", "deferred", "reopen"];

/** The names are the page's own terms. */
export const STATE_NAME: Readonly<Record<StateId, string>> = {
  new: "New",
  open: "Open",
  fixed: "Fixed",
  retest: "Retest",
  closed: "Closed",
  rejected: "Rejected",
  deferred: "Deferred",
  reopen: "Reopen",
};

/** The moves of the page's diagram. Deferred has no move out in the diagram. */
export const TRANSITIONS: Readonly<Record<StateId, readonly StateId[]>> = {
  new: ["open", "rejected"],
  open: ["fixed", "deferred"],
  fixed: ["retest"],
  retest: ["closed", "reopen"],
  reopen: ["fixed"],
  closed: [],
  rejected: [],
  deferred: [],
};

export function canMove(from: StateId, to: StateId): boolean {
  return TRANSITIONS[from].includes(to);
}

/** Example number: the visual follows one bug. */
export const BUGS_TOTAL = 1;

export const LAST_STEP = 6;

/** Where the bug is at a step. `passes` is the switch: does the retest pass? */
export function stateAt(step: number, passes: boolean): StateId {
  if (step <= 0) return "new";
  if (step === 1) return "open";
  if (step === 2) return "fixed";
  if (step === 3) return "retest";
  if (step === 4) return passes ? "closed" : "reopen";
  if (step === 5) return passes ? "closed" : "fixed";
  return "rejected";
}

/** The moves the bug has made up to this step, in order. Step 6 shows the two side exits. */
export function movesSoFar(step: number, passes: boolean): readonly (readonly [StateId, StateId])[] {
  if (step >= 6) {
    return [
      ["new", "rejected"],
      ["open", "deferred"],
    ];
  }
  const moves: [StateId, StateId][] = [];
  for (let s = 1; s <= step; s++) {
    const from = stateAt(s - 1, passes);
    const to = stateAt(s, passes);
    if (from !== to) moves.push([from, to]);
  }
  return moves;
}

/** Every state the bug has touched (they stay lit; the others are dim). */
export function visitedStates(step: number, passes: boolean): readonly StateId[] {
  const seen: StateId[] = [];
  const add = (id: StateId) => {
    if (!seen.includes(id)) seen.push(id);
  };
  if (step >= 6) {
    for (const id of ["new", "open", "rejected", "deferred"] as const) add(id);
    return seen;
  }
  for (let s = 0; s <= step; s++) add(stateAt(s, passes));
  return seen;
}

/** Example number: retest runs that have finished. Step 3 is the run itself; it ends at step 4. */
export function retestRuns(step: number): number {
  return step >= 4 && step <= 5 ? 1 : 0;
}

/** Example number: bugs in the Closed state (0 or 1). Only a passing retest closes a bug. */
export function closedCount(step: number, passes: boolean): number {
  return stateAt(step, passes) === "closed" ? 1 : 0;
}

export function isClosed(step: number, passes: boolean): boolean {
  return closedCount(step, passes) === BUGS_TOTAL;
}
