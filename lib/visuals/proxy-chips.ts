import type { Chip } from "./chips.ts";
import { EXAMPLE_REQUESTS, addressSeen, answeredBy, failedRequests, toMode } from "./proxy.ts";

/** The live numbers of each step. `live` is what the proxy does when server 1 hangs ("failover" or "wait"). */
export function proxyChips(step: number, live: unknown): readonly Chip[] {
  const mode = toMode(live);
  const [a, b] = answeredBy(step, mode);
  const chips: Chip[] = [
    { label: { en: "Answered by server 1 / 2", bn: "উত্তর দিল সার্ভার 1 / 2" }, value: `${a} / ${b}`, icon: "server" },
    { label: { en: "Failed requests", bn: "ব্যর্থ অনুরোধ" }, value: `${failedRequests(step, mode)} / ${EXAMPLE_REQUESTS}`, icon: "hops" },
  ];
  const seen = addressSeen(step);
  if (seen) chips.push({ label: { en: "Address server sees", bn: "সার্ভার যে অ্যাড্রেস দেখে" }, value: seen, icon: "globe" });
  return chips;
}
