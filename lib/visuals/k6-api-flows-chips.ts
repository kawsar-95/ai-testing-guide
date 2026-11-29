import type { Chip } from "./chips.ts";
import { CHECKS_TOTAL, checksPassed, loginCount, loginSharePercent, modeFor, requestCount, requestsInFlow } from "./k6-api-flows.ts";

/** The live numbers of each step. `live` is the way to log in ("each", "setup" or "perVU"). */
export function k6ApiFlowsChips(step: number, live: unknown): readonly Chip[] {
  if (step < 5) {
    return [
      { label: { en: "Logins", bn: "লগইন" }, value: "1", icon: "server" },
      { label: { en: "Requests", bn: "অনুরোধ" }, value: `${requestsInFlow(step)}`, icon: "download" },
      { label: { en: "Checks passed", bn: "পাশ করা চেক" }, value: `${checksPassed(step)} / ${CHECKS_TOTAL}`, icon: "globe" },
    ];
  }
  const mode = modeFor(step, live);
  return [
    { label: { en: "Logins", bn: "লগইন" }, value: `${loginCount(mode)}`, icon: "server" },
    { label: { en: "Requests", bn: "অনুরোধ" }, value: `${requestCount(mode)}`, icon: "download" },
    { label: { en: "Login share", bn: "লগইনের ভাগ" }, value: `${loginSharePercent(mode)} %`, icon: "hops" },
  ];
}
