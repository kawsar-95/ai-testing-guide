import type { Chip } from "./chips.ts";
import { ROWS_PER_SEND, balanceAtStep, clampAmount, rowsAtStep, totalDebit } from "./case-codebase-send-money.ts";

/** The live numbers of each step. `live` is the amount of the slider in Tk; the stage starts at the default. */
export function caseCodebaseSendMoneyChips(step: number, live: unknown): readonly Chip[] {
  const amount = clampAmount(live);
  return [
    { label: { en: "Total debit", bn: "মোট debit" }, value: `${totalDebit(amount)} Tk`, icon: "download" },
    { label: { en: "Ledger rows", bn: "লেজার row" }, value: `${rowsAtStep(step, amount)} / ${ROWS_PER_SEND}`, icon: "server" },
    { label: { en: "Balance", bn: "ব্যালেন্স" }, value: `${balanceAtStep(step, amount)} Tk`, icon: "hops" },
  ];
}
