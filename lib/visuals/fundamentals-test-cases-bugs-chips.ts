import type { Chip } from "./chips.ts";
import { BUGS_TOTAL, STATE_NAME, closedCount, retestRuns, stateAt } from "./fundamentals-test-cases-bugs.ts";

/** The live numbers of each step. `live` is the switch (true = the retest passes); it starts as passes. */
export function fundamentalsTestCasesBugsChips(step: number, live: unknown): readonly Chip[] {
  const passes = typeof live === "boolean" ? live : true;
  return [
    { label: { en: "State", bn: "অবস্থা" }, value: STATE_NAME[stateAt(step, passes)], icon: "hops" },
    { label: { en: "Retest runs", bn: "রিটেস্ট চালানো" }, value: `${retestRuns(step)}`, icon: "clock" },
    { label: { en: "Closed", bn: "বন্ধ" }, value: `${closedCount(step, passes)} / ${BUGS_TOTAL}`, icon: "server" },
  ];
}
