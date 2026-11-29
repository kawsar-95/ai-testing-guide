import type { Chip } from "./chips.ts";
import { memoryFiles, ruleInWindow, sessionAt, windowFill, type RuleHome } from "./ai-agents-memory.ts";

/** The live numbers of each step. `live` is where the payments rule lives: "prompt" or "claude-md". Starts at "prompt". */
export function aiAgentsMemoryChips(step: number, live: unknown): readonly Chip[] {
  const home: RuleHome = live === "claude-md" ? "claude-md" : "prompt";
  const chips: Chip[] = [
    { label: { en: "Session", bn: "সেশন" }, value: `${sessionAt(step)}`, icon: "clock" },
    { label: { en: "Memory files", bn: "মেমরি ফাইল" }, value: `${memoryFiles(step)}`, icon: "download" },
    { label: { en: "Window full", bn: "উইন্ডো ভরা" }, value: `${windowFill(step, home)} %`, icon: "server" },
  ];
  if (step >= 5) chips.push({ label: { en: "Rule in window", bn: "উইন্ডোতে নিয়ম" }, value: ruleInWindow(step, home) ? "✓" : "✗", icon: "ttl" });
  return chips;
}
