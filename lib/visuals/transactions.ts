/**
 * The data behind the Transactions visual (components/visuals/TransactionsStage.tsx).
 *
 * The page shows one transfer in PostgreSQL: BEGIN, debit account 1, SAVEPOINT, credit account 2
 * by mistake, ROLLBACK TO the savepoint, credit account 3, then COMMIT (or ROLLBACK instead).
 * Other sessions do not see the open transaction's changes until it ends.
 *
 * EXAMPLE NUMBERS: the page gives no balances. 500 / 200 / 100 and the amount 100 are invented
 * for the picture. The chips and the stage take every number from these rules.
 */

export type Ending = "commit" | "rollback";

export type Balances = readonly [number, number, number];

/** Example balances of accounts 1, 2 and 3 before the transaction. */
export const INITIAL: Balances = [500, 200, 100];
/** Example amount moved. */
export const AMOUNT = 100;
/** The savepoint's name in the page's SQL. */
export const SAVEPOINT_NAME = "before_credit";

/** The step (0-based) where the transaction ends with COMMIT or ROLLBACK. */
export const END_STEP = 6;

/** The balances the open transaction sees at each step 0 to 5 (what the session itself reads). */
const MINE: readonly Balances[] = [
  [500, 200, 100], // BEGIN
  [400, 200, 100], // debit account 1
  [400, 200, 100], // SAVEPOINT
  [400, 300, 100], // credit the wrong account (2)
  [400, 200, 100], // ROLLBACK TO the savepoint: only the credit is undone
  [400, 200, 200], // credit account 3
];

/** The statement sent at each step, as shown on the stage. `end` is the choice at the last step. */
export function statement(step: number, end: Ending): string {
  const s = Math.max(0, Math.min(step, END_STEP));
  if (s === END_STEP) return end === "commit" ? "COMMIT" : "ROLLBACK";
  return ["BEGIN", `UPDATE id 1 · −${AMOUNT}`, "SAVEPOINT", `UPDATE id 2 · +${AMOUNT}`, "ROLLBACK TO", `UPDATE id 3 · +${AMOUNT}`][s] ?? "BEGIN";
}

/** Which account (0 to 2) the statement of this step touches, or -1 for a control command. */
export function touched(step: number): number {
  return [-1, 0, -1, 1, 1, 2, -1][Math.max(0, Math.min(step, END_STEP))] ?? -1;
}

/** What the session that runs the transaction reads at a step. */
export function mineAt(step: number, end: Ending): Balances {
  const s = Math.max(0, Math.min(step, END_STEP));
  if (s < END_STEP) return MINE[s] ?? INITIAL;
  return end === "commit" ? (MINE[END_STEP - 1] ?? INITIAL) : INITIAL;
}

/** What every other session reads: the committed state only. It changes only at COMMIT. */
export function othersAt(step: number, end: Ending): Balances {
  const s = Math.max(0, Math.min(step, END_STEP));
  if (s < END_STEP) return INITIAL;
  return end === "commit" ? (MINE[END_STEP - 1] ?? INITIAL) : INITIAL;
}

export function isOpen(step: number): boolean {
  return step < END_STEP;
}

/** Savepoints alive: set at step 2, still defined after ROLLBACK TO, gone when the transaction ends. */
export function savepoints(step: number): number {
  return step >= 2 && step < END_STEP ? 1 : 0;
}

export function total(b: Balances): number {
  return b[0] + b[1] + b[2];
}

/** How many accounts differ between what the session reads and what the others read. */
export function hiddenCount(step: number, end: Ending): number {
  const a = mineAt(step, end);
  const b = othersAt(step, end);
  return [0, 1, 2].filter((i) => a[i] !== b[i]).length;
}

/** Accounts whose committed value changed from the start. */
export function changedForOthers(step: number, end: Ending): readonly number[] {
  const b = othersAt(step, end);
  return [0, 1, 2].filter((i) => b[i] !== INITIAL[i]);
}

export function fmt(b: Balances): string {
  return b.join("·");
}
