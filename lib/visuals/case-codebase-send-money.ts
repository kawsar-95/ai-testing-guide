/**
 * Rules of the "Send Money inside one transaction" visual.
 *
 * From the page (sendMoney.controller.js): 9 steps, the lock `FOR UPDATE` on the sender balance,
 * limits and balance checked inside the lock, 3 ledger rows (sender debit, receiver credit, fee
 * credit to SYSTEM), commit, and a rollback of all 3 rows if any step fails.
 *
 * EXAMPLE NUMBERS (not on the page): the sender balance of 5000 Tk, the fee of 1 %, the amounts
 * of the slider, and the default amount. The page only says that fees come from the
 * `Commissions` table. The page gives no numbers for the limits, so the stage draws none.
 */

/** Example: the balance of the sender. */
export const BALANCE = 5000;
/** Example: a fee of 1 % of the amount, rounded to a whole Tk. */
export const FEE_PERCENT = 1;
/** Example: the range of the slider. */
export const MIN_AMOUNT = 50;
export const MAX_AMOUNT = 10000;
export const STEP_AMOUNT = 50;
export const DEFAULT_AMOUNT = 1000;

/** The page: Send Money writes 3 ledger rows. */
export const ROWS_PER_SEND = 3;
/** The last step index of the lesson (0-based). */
export const LAST_STEP = 6;
/** Step where the balance check runs, the rows are written, and the end result shows. */
export const BALANCE_STEP = 4;
export const WRITE_STEP = 5;
export const END_STEP = 6;

export type RowId = "sender" | "receiver" | "system";
export const ROW_IDS: readonly RowId[] = ["sender", "receiver", "system"];

/** Keep a value from the slider inside the range; anything else gives the default. */
export function clampAmount(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_AMOUNT;
  const snapped = Math.round(live / STEP_AMOUNT) * STEP_AMOUNT;
  return Math.min(MAX_AMOUNT, Math.max(MIN_AMOUNT, snapped));
}

export function feeFor(amount: number): number {
  return Math.round((amount * FEE_PERCENT) / 100);
}

/** The sender pays the amount plus the fee. */
export function totalDebit(amount: number): number {
  return amount + feeFor(amount);
}

/** The balance check of step 7 on the page: does the balance cover the amount plus the fee? */
export function covers(amount: number): boolean {
  return BALANCE >= totalDebit(amount);
}

/** The three ledger rows of one send: debit and credit each in Tk. */
export function ledgerRows(amount: number): readonly { id: RowId; debit: number; credit: number }[] {
  return [
    { id: "sender", debit: totalDebit(amount), credit: 0 },
    { id: "receiver", debit: 0, credit: amount },
    { id: "system", debit: 0, credit: feeFor(amount) },
  ];
}

/** Rows saved at the end: 3 if the balance covers, else 0 (the transaction rolls back). */
export function rowsSaved(amount: number): number {
  return covers(amount) ? ROWS_PER_SEND : 0;
}

/** Rows in the ledger at this step. They exist only after the write step, and only if the check passed. */
export function rowsAtStep(step: number, amount: number): number {
  return step >= WRITE_STEP ? rowsSaved(amount) : 0;
}

/** The balance after the send: the old balance minus the total debit, or no change after a rollback. */
export function balanceAfter(amount: number): number {
  return covers(amount) ? BALANCE - totalDebit(amount) : BALANCE;
}

/** The balance the sender sees at this step: it changes only after the commit. */
export function balanceAtStep(step: number, amount: number): number {
  return step >= END_STEP ? balanceAfter(amount) : BALANCE;
}

/** Is the sender row locked at this step? From the lock (step 2) until the commit or rollback. */
export function lockedAtStep(step: number): boolean {
  return step >= 2 && step < END_STEP;
}

/** The largest amount (on the slider grid) that the balance still covers. */
export function maxCoveredAmount(): number {
  let best = MIN_AMOUNT;
  for (let a = MIN_AMOUNT; a <= MAX_AMOUNT; a += STEP_AMOUNT) if (covers(a)) best = a;
  return best;
}
