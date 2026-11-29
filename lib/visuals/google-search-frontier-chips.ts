import type { Chip } from "./chips.ts";
import { clampDelay, crawlRate, FIRST_STEP_WITH_HOSTS, fmtRate, fmtSeconds, hostDelays, PAGES_TARGET, singleRate, STEP_WAIT } from "./google-search-frontier.ts";

/** The live numbers of each step. `live` is the slider: the politeness delay per host, in seconds. */
export function googleSearchFrontierChips(step: number, live: unknown): readonly Chip[] {
  const delay = clampDelay(live);
  const chips: Chip[] = [{ label: { en: "Delay per host", bn: "হোস্ট প্রতি বিলম্ব" }, value: fmtSeconds(delay), icon: "clock" }];
  if (step < FIRST_STEP_WITH_HOSTS) {
    chips.push({ label: { en: "Pages to find", bn: "খোঁজার পেজ" }, value: `${PAGES_TARGET / 1_000_000_000} B`, icon: "globe" });
    return chips;
  }
  chips.push({ label: { en: "Crawl rate", bn: "ক্রল হার" }, value: fmtRate(crawlRate(step, delay)), icon: "download" });
  chips.push({ label: { en: "One host alone", bn: "একটা হোস্ট একা" }, value: fmtRate(singleRate(delay)), icon: "server" });
  if (step >= STEP_WAIT) chips.push({ label: { en: "a.com delay", bn: "a.com বিলম্ব" }, value: fmtSeconds(hostDelays(step, delay)[0] ?? delay), icon: "ttl" });
  return chips;
}
