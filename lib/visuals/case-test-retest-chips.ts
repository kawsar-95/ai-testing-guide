import type { Chip } from "./chips.ts";
import {
  AC_COUNT,
  BUG_CANDIDATES,
  CHARTERS,
  CHARTERS_RUN,
  CHARTER_HOURS,
  FAILED,
  ISSUES,
  NOT_EXECUTED,
  PASS,
  RETEST_REPORTS,
  STEP_CASES,
  STEP_CHARTERS,
  STEP_GATE,
  STEP_PR9,
  STEP_RUN,
  TOTAL,
  clampFixed,
  fixesAt,
  stillFailing,
} from "./case-test-retest.ts";

/** The live numbers of each step. `live` is the slider: how many of the 5 failures PR #9 fixes (example; the page says 4). */
export function caseTestRetestChips(step: number, live: unknown): readonly Chip[] {
  const k = clampFixed(live);
  if (step >= STEP_PR9) {
    return [
      { label: { en: "PR #9 fixes", bn: "PR #9 ঠিক করে" }, value: `${fixesAt(step, k)} / ${FAILED}`, icon: "server" },
      { label: { en: "Still failing", bn: "এখনো ব্যর্থ" }, value: `${stillFailing(step, k)}`, icon: "hops" },
      { label: { en: "Retest reports", bn: "রিটেস্ট রিপোর্ট" }, value: `${RETEST_REPORTS}`, icon: "download" },
    ];
  }
  if (step >= STEP_RUN) {
    return [
      { label: { en: "Passed", bn: "পাস" }, value: `${PASS} / ${TOTAL}`, icon: "server" },
      { label: { en: "Failed", bn: "ব্যর্থ" }, value: `${FAILED}`, icon: "hops" },
      { label: { en: "Not executed", bn: "চালানো হয়নি" }, value: `${NOT_EXECUTED}`, icon: "clock" },
    ];
  }
  if (step >= STEP_GATE) {
    return [
      { label: { en: "Bug candidates", bn: "বাগ প্রার্থী" }, value: `${BUG_CANDIDATES}`, icon: "hops" },
      { label: { en: "Cases", bn: "কেস" }, value: `${TOTAL}`, icon: "server" },
      { label: { en: "Charters run", bn: "চার্টার চলেছে" }, value: `${CHARTERS_RUN} / ${CHARTERS}`, icon: "clock" },
    ];
  }
  if (step >= STEP_CASES) {
    return [
      { label: { en: "Cases", bn: "কেস" }, value: `${TOTAL}`, icon: "server" },
      { label: { en: "AC", bn: "AC-র সংখ্যা" }, value: `${AC_COUNT}`, icon: "globe" },
      { label: { en: "Charters run", bn: "চার্টার চলেছে" }, value: `${CHARTERS_RUN} / ${CHARTERS}`, icon: "clock" },
    ];
  }
  if (step >= STEP_CHARTERS) {
    return [
      { label: { en: "Charters run", bn: "চার্টার চলেছে" }, value: `${CHARTERS_RUN} / ${CHARTERS}`, icon: "hops" },
      { label: { en: "Planned time", bn: "পরিকল্পিত সময়" }, value: `${CHARTER_HOURS} h`, icon: "clock" },
    ];
  }
  return [
    { label: { en: "Issues in PR #8", bn: "PR #8-এর ইস্যু" }, value: `${ISSUES}`, icon: "hops" },
    { label: { en: "Tests run", bn: "টেস্ট চলেছে" }, value: "0", icon: "clock" },
  ];
}
