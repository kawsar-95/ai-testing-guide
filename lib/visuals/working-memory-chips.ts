import type { Chip } from "./chips.ts";
import { freeTokens, k, ruleInWindow, tokensAfterRule, toolsShare, usedTokens, WINDOW } from "./working-memory.ts";

/** The live numbers of each step. `live` is the tools switch (true = many tools); the stage starts with few tools. */
export function workingMemoryChips(step: number, live: unknown): readonly Chip[] {
  const many = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Used", bn: "ব্যবহৃত" }, value: `${k(usedTokens(step, many))} / ${k(WINDOW)}`, icon: "download" },
    { label: { en: "Free", bn: "খালি" }, value: k(freeTokens(step, many)), icon: "server" },
    { label: { en: "Tools share", bn: "টুলের অংশ" }, value: `${toolsShare(step, many)}%`, icon: "hops" },
  ];
  const after = tokensAfterRule(step, many);
  if (ruleInWindow(step) && after !== null) {
    chips.push({ label: { en: "After the rule", bn: "নিয়মের পরে" }, value: k(after), icon: "ttl" });
  }
  return chips;
}
