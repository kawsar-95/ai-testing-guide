import type { Chip } from "./chips.ts";
import { seenFailing, testsWritten, turnsDone } from "./fundamentals-lifecycles.ts";

/** The live numbers of each step. `live` is the toggle (true = test first); the stage starts test first. */
export function fundamentalsLifecyclesChips(step: number, live: unknown): readonly Chip[] {
  const testFirst = typeof live === "boolean" ? live : true;
  return [
    { label: { en: "Turns done", bn: "শেষ হওয়া পালা" }, value: `${turnsDone(step)}`, icon: "hops" },
    { label: { en: "Tests", bn: "টেস্ট" }, value: `${testsWritten(step)}`, icon: "download" },
    { label: { en: "Seen failing", bn: "আগে ব্যর্থ দেখা" }, value: `${seenFailing(step, testFirst)} / ${testsWritten(step)}`, icon: "server" },
  ];
}
