import type { Chip } from "./chips.ts";
import {
  MAX_TOKENS,
  STATUS,
  TPS,
  TRUNCATED_LIMIT_PERCENT,
  TTFT_MS,
  counts,
  longRequestPercent,
  longTimePercent,
  longTokenPercent,
  seconds,
  totalMs,
} from "./ai-load-testing.ts";

/** The live numbers of each step. `live` is the mix switch (true = weighted mix); the stage starts on the mix. */
export function aiLoadTestingChips(step: number, live: unknown): readonly Chip[] {
  const mix = typeof live === "boolean" ? live : true;
  const c = counts(mix);
  const ttft: Chip = { label: { en: "TTFT", bn: "TTFT সময়" }, value: seconds(TTFT_MS), icon: "clock" };
  if (step <= 0) {
    return [
      { label: { en: "max_tokens", bn: "max_tokens সীমা" }, value: `${MAX_TOKENS.short}`, icon: "download" },
      { label: { en: "Speed", bn: "গতি" }, value: `${TPS} tok/s`, icon: "server" },
    ];
  }
  if (step === 1) return [ttft, { label: { en: "Speed", bn: "গতি" }, value: `${TPS} tok/s`, icon: "server" }];
  if (step === 2) {
    return [
      ttft,
      { label: { en: "Short total", bn: "ছোটর মোট" }, value: seconds(totalMs("short")), icon: "clock" },
      { label: { en: "Long total", bn: "লম্বার মোট" }, value: seconds(totalMs("long")), icon: "clock" },
    ];
  }
  if (step === 3) {
    return [
      { label: { en: "Long requests", bn: "লম্বা অনুরোধ" }, value: `${c.long} / ${c.all}`, icon: "hops" },
      { label: { en: "Weights", bn: "ওজন" }, value: `${c.short} : ${c.long}`, icon: "server" },
    ];
  }
  if (step === 4) {
    return [
      { label: { en: "Long requests", bn: "লম্বা অনুরোধ" }, value: `${longRequestPercent(mix)}%`, icon: "hops" },
      { label: { en: "Long tokens", bn: "লম্বা টোকেন" }, value: `${longTokenPercent(mix)}%`, icon: "download" },
      { label: { en: "Long time", bn: "লম্বা সময়" }, value: `${longTimePercent(mix)}%`, icon: "clock" },
    ];
  }
  if (step === 5) {
    return [
      { label: { en: "Long tokens", bn: "লম্বা টোকেন" }, value: `${longTokenPercent(mix)}%`, icon: "download" },
      { label: { en: "Truncated limit", bn: "কাটার সীমা" }, value: `< ${TRUNCATED_LIMIT_PERCENT}%`, icon: "ttl" },
    ];
  }
  return [
    { label: { en: "Status", bn: "স্ট্যাটাস" }, value: `${STATUS}`, icon: "globe" },
    { label: { en: "Truncated limit", bn: "কাটার সীমা" }, value: `< ${TRUNCATED_LIMIT_PERCENT}%`, icon: "ttl" },
  ];
}
