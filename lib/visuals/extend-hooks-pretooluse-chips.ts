import type { Chip } from "./chips.ts";
import { ATTEMPTS, DEFAULT_MODE, ENV_ATTEMPT, MODES, blockedCount, exitCode, hookRuns, protectedChanged, protectedTotal, type Mode } from "./extend-hooks-pretooluse.ts";

/** The live numbers of each step. `live` is the rule's place ("md", "exit2" or "exit1"); the stage starts at "exit2". */
export function extendHooksPretooluseChips(step: number, live: unknown): readonly Chip[] {
  const mode: Mode = typeof live === "string" && (MODES as readonly string[]).includes(live) ? (live as Mode) : DEFAULT_MODE;
  const chips: Chip[] = [
    { label: { en: "Hook runs", bn: "হুক চলা" }, value: `${hookRuns(mode)} / ${ATTEMPTS.length}`, icon: "server" },
    { label: { en: "Blocked", bn: "ব্লক হয়েছে" }, value: `${blockedCount(mode)} / ${ATTEMPTS.length}`, icon: "hops" },
    { label: { en: "Protected files changed", bn: "বদলানো সুরক্ষিত ফাইল" }, value: `${protectedChanged(mode)} / ${protectedTotal()}`, icon: "globe" },
  ];
  if (step >= 4) {
    const code = exitCode(mode, ENV_ATTEMPT);
    chips.push({ label: { en: "Exit code", bn: "এক্সিট কোড" }, value: code === null ? "—" : `${code}`, icon: "download" });
  }
  return chips;
}
