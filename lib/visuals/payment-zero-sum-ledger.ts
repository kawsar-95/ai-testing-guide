/**
 * The data behind the "money order adds to zero" visual (components/visuals/PaymentZeroSumLedgerStage.tsx).
 *
 * From the page: a 20-dollar trip becomes four lines. The payer escrow pays 18 (fare) and 2 (service fee),
 * the payee escrow gets 18 and the Uber escrow gets 2. Uber checks that all lines add up to zero before it
 * saves an order, and a saved order never changes. A price fix is a new order for the difference.
 *
 * EXAMPLE NUMBERS (not on the page): the slider range of the service fee (0 to 6 dollars) and the
 * 3-dollar price fix. The page gives only the 20 / 18 / 2 split.
 */

export const TRIP_TOTAL = 20;
export const DEFAULT_FEE = 2;
/** Example range of the slider. */
export const FEE_MIN = 0;
export const FEE_MAX = 6;
/** Example price fix: the fare goes down by 3 dollars. */
export const ADJUST = 3;

export type Account = "payer" | "payee" | "uber";
/** One line of an order. A negative amount is money out (debit), a positive one is money in (credit). */
export type Line = { account: Account; amount: number; memo: "fare" | "fee" | "fare fix" };

export function clampFee(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DEFAULT_FEE;
  return Math.max(FEE_MIN, Math.min(FEE_MAX, n));
}

export function fareFor(fee: number): number {
  return TRIP_TOTAL - clampFee(fee);
}

/** The four lines of the first order. */
export function orderOneLines(fee: number): readonly Line[] {
  const f = clampFee(fee);
  const fare = fareFor(f);
  return [
    { account: "payer", amount: -fare, memo: "fare" },
    { account: "payer", amount: -f, memo: "fee" },
    { account: "payee", amount: fare, memo: "fare" },
    { account: "uber", amount: f, memo: "fee" },
  ];
}

/** The second order: only the difference of the price fix. The payer gets money back from the payee. */
export function orderTwoLines(): readonly Line[] {
  return [
    { account: "payer", amount: ADJUST, memo: "fare fix" },
    { account: "payee", amount: -ADJUST, memo: "fare fix" },
  ];
}

export function sumOf(lines: readonly Line[]): number {
  return lines.reduce((total, line) => total + line.amount, 0);
}

/** The pre-commit check: an order is saved only if its lines add up to zero. */
export function canSave(lines: readonly Line[]): boolean {
  return sumOf(lines) === 0;
}

export function payerOut(fee: number): number {
  return -sumOf(orderOneLines(fee).filter((l) => l.account === "payer"));
}
export function payeeIn(fee: number): number {
  return sumOf(orderOneLines(fee).filter((l) => l.account === "payee"));
}
export function uberIn(fee: number): number {
  return sumOf(orderOneLines(fee).filter((l) => l.account === "uber"));
}

/** Net money out of the payer / into the payee after both orders. */
export function payerNet(fee: number): number {
  return payerOut(fee) - ADJUST;
}
export function payeeNet(fee: number): number {
  return payeeIn(fee) - ADJUST;
}

/** How many orders are saved for the trip at a step (0 to 7) of the visual. */
export function ordersSaved(step: number): number {
  if (step < 5) return 0;
  return step < 7 ? 1 : 2;
}

/** How many lines have been written at a step. Order one has 4 lines, order two has 2. */
export function linesWritten(step: number): number {
  if (step < 3) return 0;
  return step < 7 ? 4 : 6;
}
