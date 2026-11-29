import type { Chip } from "./chips.ts";
import { answering, asMode, JWT_EXP_MIN, loggedInPct, serversUp } from "./stateless-service.ts";

/** The live numbers of each step. `live` is the mode switch ("memory", "redis" or "jwt"); the stage starts on memory. */
export function statelessServiceChips(step: number, live: unknown): readonly Chip[] {
  const mode = asMode(live);
  const chips: Chip[] = [
    { label: { en: "Servers that answer", bn: "যে সার্ভার উত্তর দেয়" }, value: `${answering(mode, step)} / ${serversUp(step).length}`, icon: "server" },
    { label: { en: "Stay logged in", bn: "লগ-ইন থাকে" }, value: `${loggedInPct(mode, step)} %`, icon: "globe" },
  ];
  if (mode === "jwt" && step >= 1) chips.push({ label: { en: "Token life", bn: "টোকেনের মেয়াদ" }, value: `${JWT_EXP_MIN} min`, icon: "ttl" });
  return chips;
}
