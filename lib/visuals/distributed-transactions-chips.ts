import type { Chip } from "./chips.ts";
import { clampFail, committedToUndo, compensationsRun, isSaga, locksHeld } from "./distributed-transactions.ts";

/** The live numbers of each step. `live` is the failing step (1 to 3); the stage starts at 3. */
export function distributedTransactionsChips(step: number, live: unknown): readonly Chip[] {
  const fail = clampFail(live);
  const chips: Chip[] = [
    { label: { en: "Locks held", bn: "ধরা লক" }, value: `${locksHeld(step, fail)}`, icon: "ttl" },
    { label: { en: "Committed, to undo", bn: "কমিট, আন্ডু বাকি" }, value: `${committedToUndo(step, fail)}`, icon: "download" },
  ];
  if (isSaga(step)) chips.push({ label: { en: "Compensations run", bn: "চালানো আন্ডু" }, value: `${compensationsRun(step, fail)}`, icon: "hops" });
  return chips;
}
