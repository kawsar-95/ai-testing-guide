import type { Chip } from "./chips.ts";
import { hostsReached, ENVS, logShows, TOKEN, vusAt } from "./k6-env-and-data.ts";

/** The live numbers of each step. `live` is true when the token comes from a secret source; the stage starts with `-e`. */
export function k6EnvAndDataChips(step: number, live: unknown): readonly Chip[] {
  const secret = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Hosts reached", bn: "পৌঁছানো হোস্ট" }, value: `${hostsReached(step)} / ${ENVS.length}`, icon: "server" },
    { label: { en: "VUs", bn: "ভিইউ (VU)" }, value: `${vusAt(step)}`, icon: "hops" },
  ];
  if (logShows(step)) {
    chips.push({ label: { en: "Token in log", bn: "লগে টোকেন" }, value: secret ? "***" : TOKEN, icon: "globe" });
  }
  return chips;
}
