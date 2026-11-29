import type { Chip } from "./chips.ts";
import { clampFee, ordersSaved, payeeIn, payerOut, sumOf, orderOneLines, uberIn } from "./payment-zero-sum-ledger.ts";

/** The live numbers of each step. `live` is the service fee in dollars (the slider). */
export function paymentZeroSumLedgerChips(step: number, live: unknown): readonly Chip[] {
  const fee = clampFee(live);
  const orders: Chip = { label: { en: "Orders saved", bn: "সেভ করা অর্ডার" }, value: `${ordersSaved(step)}`, icon: "download" };
  if (step < 3) {
    return [{ label: { en: "Service fee", bn: "সার্ভিস ফি" }, value: `$${fee}`, icon: "server" }, orders];
  }
  return [
    { label: { en: "Payer out", bn: "পেয়ার থেকে বের" }, value: `$${payerOut(fee)}`, icon: "clock" },
    { label: { en: "Payee in / Uber in", bn: "Payee-তে / Uber-এ জমা" }, value: `$${payeeIn(fee)} / $${uberIn(fee)}`, icon: "hops" },
    { label: { en: "Sum of lines", bn: "লাইনের যোগফল" }, value: `${sumOf(orderOneLines(fee))}`, icon: "globe" },
    orders,
  ];
}
