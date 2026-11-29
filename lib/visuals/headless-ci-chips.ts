import type { Chip } from "./chips.ts";
import { EXAMPLE_LOG_MB, STDIN_LIMIT_MB, callsAsked, callsRun } from "./headless-ci.ts";

/** The live numbers of each step. `live` is the rule switch (true = Bash(npm test) is allowed); the stage starts with no allow rule. */
export function headlessCiChips(step: number, live: unknown): readonly Chip[] {
  const allowed = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Stdin limit", bn: "stdin সীমা" }, value: `${STDIN_LIMIT_MB} MB`, icon: "download" },
    { label: { en: "Calls run", bn: "চলা কল" }, value: `${callsRun(step, allowed)} / ${callsAsked(step)}`, icon: "server" },
  ];
  if (step === 5 || step === 6) chips.push({ label: { en: "Exit code", bn: "এক্সিট কোড" }, value: "0 / ≠0", icon: "hops" });
  if (step === 7) chips.push({ label: { en: "Log (example)", bn: "লগ (উদাহরণ)" }, value: `${EXAMPLE_LOG_MB} MB`, icon: "globe" });
  return chips;
}
