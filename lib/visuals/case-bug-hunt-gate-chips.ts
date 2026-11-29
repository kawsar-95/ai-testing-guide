import type { Chip } from "./chips.ts";
import { approvedCount, flaggedCount, gateAt, inReport, rejectedCount } from "./case-bug-hunt-gate.ts";

/** The live numbers of each step. `live` is the reviewer switch (true = reviewer started); it starts on. */
export function caseBugHuntGateChips(step: number, live: unknown): readonly Chip[] {
  const review = typeof live === "boolean" ? live : true;
  const gate = gateAt(step, review);
  const gateValue = gate === "idle" ? "—" : gate === "off" ? "OFF" : gate;
  const chips: Chip[] = [
    { label: { en: "Gate", bn: "গেট" }, value: gateValue, icon: "hops" },
    { label: { en: "Flagged / rejected", bn: "ফ্ল্যাগ / বাতিল" }, value: `${flaggedCount(step, review)} / ${rejectedCount(step, review)}` },
    { label: { en: "Approved", bn: "অনুমোদিত" }, value: `${approvedCount(step, review)}` },
  ];
  if (step >= 6) chips.push({ label: { en: "In bug.md", bn: "bug.md-তে" }, value: `${inReport(step, review)}`, icon: "download" });
  return chips;
}
