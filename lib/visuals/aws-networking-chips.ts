import type { Chip } from "./chips.ts";
import { blockedAt, EXAMPLE_PREFIX, GATES, gatesPassed, SCENARIOS, usableAddresses, type Gate, type Scenario } from "./aws-networking.ts";

const STOP_NAME: Record<Gate, string> = { route: "route", ip: "public IP", nacl: "NACL", sg: "SG" };

/** `live` is the gate the reader closed (or "open"); the stage starts with all four gates open. */
export function awsNetworkingChips(step: number, live: unknown): readonly Chip[] {
  const scenario: Scenario = SCENARIOS.find((s) => s === live) ?? "open";
  const chips: Chip[] = [{ label: { en: "Gates passed", bn: "পার হওয়া গেট" }, value: `${gatesPassed(step, scenario)} / ${GATES.length}`, icon: "hops" }];
  chips.push({ label: { en: "Usable IPs", bn: "ব্যবহারযোগ্য IP" }, value: `${usableAddresses(EXAMPLE_PREFIX)}`, icon: "server" });
  const blocked = blockedAt(step, scenario);
  if (blocked) chips.push({ label: { en: "Stopped at", bn: "থেমেছে" }, value: STOP_NAME[blocked], icon: "globe" });
  return chips;
}
