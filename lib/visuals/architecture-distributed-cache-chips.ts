import type { Chip } from "./chips.ts";
import { modeAt, SERVERS, serversWithOtp, ttlLeft, verifyPassed, verifyTargets } from "./architecture-distributed-cache.ts";

/** The live numbers of each step. `live` is the cache switch ("local" or "shared"); the stage starts local. */
export function architectureDistributedCacheChips(step: number, live: unknown): readonly Chip[] {
  const mode = modeAt(step, live);
  const chips: Chip[] = [
    { label: { en: "Servers with the OTP", bn: "OTP আছে যে সার্ভারে" }, value: `${serversWithOtp(step, mode)} / ${SERVERS}`, icon: "server" },
  ];
  const tries = verifyTargets(step).length;
  if (tries > 0) chips.push({ label: { en: "Verify passes", bn: "ভেরিফাই সফল" }, value: `${verifyPassed(step, mode)} / ${tries}`, icon: "hops" });
  else chips.push({ label: { en: "App servers", bn: "অ্যাপ সার্ভার" }, value: `${SERVERS}`, icon: "globe" });
  const ttl = ttlLeft(step);
  if (ttl !== null) chips.push({ label: { en: "TTL left", bn: "TTL বাকি" }, value: `${ttl} s`, icon: "ttl" });
  return chips;
}
