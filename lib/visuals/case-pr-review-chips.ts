import type { Chip } from "./chips.ts";
import { AC_TOTAL, REPORTS_TOTAL, SHOWN_AT, acSoFar, reportsSoFar, toolLabel } from "./case-pr-review.ts";

/** The live numbers of each step. `live` is the read-only switch (true = a tools list); the stage starts with the prompt only. */
export function casePrReviewChips(step: number, live: unknown): readonly Chip[] {
  const enforced = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Acceptance criteria", bn: "অ্যাকসেপ্টেন্স ক্রাইটেরিয়া" }, value: `${acSoFar(step)} / ${AC_TOTAL}`, icon: "download" },
    { label: { en: "Reports", bn: "রিপোর্ট" }, value: `${reportsSoFar(step)} / ${REPORTS_TOTAL}`, icon: "globe" },
  ];
  if (step >= SHOWN_AT.reviewer) chips.push({ label: { en: "Reviewer tools", bn: "রিভিউয়ারের টুল" }, value: toolLabel(enforced), icon: "server" });
  return chips;
}
