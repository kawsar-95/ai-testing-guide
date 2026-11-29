import type { Chip } from "./chips.ts";
import { COMPACT_STEP, fmtTokens, freedAt, ruleKept, usedPct } from "./harness-context-window.ts";

/** The live numbers of each step. `live` is true when the rule is in CLAUDE.md; the stage starts with the rule in the chat only. */
export function harnessContextWindowChips(step: number, live: unknown): readonly Chip[] {
  const inClaudeMd = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [{ label: { en: "Window used", bn: "উইন্ডো ব্যবহৃত" }, value: `${usedPct(step)} %`, icon: "server" }];
  if (step >= COMPACT_STEP) chips.push({ label: { en: "Tokens freed", bn: "খালি হওয়া টোকেন" }, value: fmtTokens(freedAt(step)), icon: "download" });
  chips.push({ label: { en: "Rules kept", bn: "রাখা নিয়ম" }, value: ruleKept(step, inClaudeMd) ? "1 / 1" : "0 / 1", icon: "hops" });
  return chips;
}
