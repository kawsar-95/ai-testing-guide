import type { Chip } from "./chips.ts";
import { BROWSER_LAUNCHES, contextsFor, cookiesSeenByB, testBPasses } from "./playwright-with-claude.ts";

/** The live numbers of each step. `live` is the switch (true = contexts shared); the stage starts isolated. */
export function playwrightWithClaudeChips(step: number, live: unknown): readonly Chip[] {
  const shared = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Contexts", bn: "কনটেক্সট" }, value: `${contextsFor(step, shared)}`, icon: "server" },
    { label: { en: "Cookies seen by B", bn: "B যত cookie দেখে" }, value: `${cookiesSeenByB(step, shared)}`, icon: "globe" },
    { label: { en: "Browser launches", bn: "browser চালু" }, value: `${BROWSER_LAUNCHES}`, icon: "download" },
  ];
  if (step >= 4) chips.push({ label: { en: "Test B", bn: "টেস্ট B" }, value: testBPasses(step, shared) ? "✓" : "✗", icon: "hops" });
  return chips;
}
