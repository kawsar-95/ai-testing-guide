import type { Chip } from "./chips.ts";
import { caughtByCheck, caughtByYou, commitsAt, roundsDone } from "./vibe-coding-loop.ts";

/** The live numbers of each step. `live` is the check switch (true = the agent has a test command); the stage starts with no check. */
export function vibeCodingLoopChips(step: number, live: unknown): readonly Chip[] {
  const check = typeof live === "boolean" ? live : false;
  return [
    { label: { en: "Loop rounds", bn: "লুপ রাউন্ড" }, value: `${roundsDone(step, check)}`, icon: "hops" },
    { label: { en: "Caught by check", bn: "চেকে ধরা" }, value: `${caughtByCheck(step, check)}`, icon: "server" },
    { label: { en: "Caught by you", bn: "আপনার ধরা" }, value: `${caughtByYou(step, check)}`, icon: "globe" },
    { label: { en: "Commits", bn: "কমিট" }, value: `${commitsAt(step)}`, icon: "download" },
  ];
}
