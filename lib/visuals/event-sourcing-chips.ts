import type { Chip } from "./chips.ts";
import { clash, EVENTS_CHANGED, normaliseN, replayCount, snapshotsAt, storedCount } from "./event-sourcing.ts";

/** The live numbers of each step. `live` is the snapshot interval N from the slider (0 = off). */
export function eventSourcingChips(step: number, live: unknown): readonly Chip[] {
  const n = normaliseN(live);
  const chips: Chip[] = [
    step <= 0
      ? { label: { en: "Rows stored", bn: "জমা সারি" }, value: `${storedCount(step)}`, icon: "server" }
      : { label: { en: "Events stored", bn: "জমা ইভেন্ট" }, value: `${storedCount(step)}`, icon: "server" },
  ];
  if (step <= 0) chips.push({ label: { en: "Old values kept", bn: "রাখা পুরোনো মান" }, value: "0", icon: "ttl" });
  if (step >= 1 && step <= 3) chips.push({ label: { en: "Events changed", bn: "বদলানো ইভেন্ট" }, value: `${EVENTS_CHANGED}`, icon: "ttl" });
  if (step >= 2) chips.push({ label: { en: "Events to replay", bn: "রিপ্লের ইভেন্ট" }, value: `${replayCount(step, n)}`, icon: "clock" });
  if (step >= 5) chips.push({ label: { en: "Snapshots", bn: "স্ন্যাপশট" }, value: `${snapshotsAt(step, n)}`, icon: "download" });
  if (step >= 7) chips.push({ label: { en: "Appends rejected", bn: "বাতিল অ্যাপেন্ড" }, value: `${clash().rejected}`, icon: "hops" });
  return chips;
}
