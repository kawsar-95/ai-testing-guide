import type { Chip } from "./chips.ts";
import { HOT_STEP, effectiveQueues, fightersAt, formatCount, formatMinutes, lagMin, p99Min } from "./reddit-vote-queues.ts";

/** The live numbers of each step. `live` is the slider: how many queues (1 to 10, used from step 4). */
export function redditVoteQueuesChips(step: number, live: unknown): readonly Chip[] {
  const chips: Chip[] = [
    { label: { en: "Queues", bn: "কিউ" }, value: `${effectiveQueues(step, live)}`, icon: "download" },
    { label: { en: "Processors per lock", bn: "প্রতি লকে প্রসেসর" }, value: formatCount(fightersAt(step, live)), icon: "hops" },
    { label: { en: "Score lag", bn: "স্কোর দেরি" }, value: formatMinutes(lagMin(step, live)), icon: "clock" },
  ];
  if (step >= HOT_STEP) chips.push({ label: { en: "Slowest 1% (p99)", bn: "সবচেয়ে ধীর 1% (p99)" }, value: formatMinutes(p99Min(step, live)), icon: "ttl" });
  return chips;
}
