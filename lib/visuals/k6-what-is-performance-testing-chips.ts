import type { Chip } from "./chips.ts";
import { errorPct, latencyMs, passesSlo, throughput, usersFor } from "./k6-what-is-performance-testing.ts";

/** The live numbers of each step. `live` is the slider (users); before it moves, the step sets the users. */
export function k6WhatIsPerformanceTestingChips(step: number, live: unknown): readonly Chip[] {
  const users = usersFor(step, live);
  const chips: Chip[] = [];
  if (step < 6) chips.push({ label: { en: "Users", bn: "ব্যবহারকারী" }, value: `${users}`, icon: "hops" });
  chips.push(
    { label: { en: "Response time", bn: "রেসপন্স টাইম" }, value: `${latencyMs(users)} ms`, icon: "clock" },
    { label: { en: "Throughput", bn: "থ্রুপুট" }, value: `${throughput(users)} req/s`, icon: "download" },
    { label: { en: "Error rate", bn: "এরর রেট" }, value: `${errorPct(users)}%`, icon: "server" },
  );
  if (step >= 6) chips.push({ label: { en: "SLO", bn: "SLO ফল" }, value: passesSlo(users) ? "✓" : "✗", icon: "ttl" });
  return chips;
}
