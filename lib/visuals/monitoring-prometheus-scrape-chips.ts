import type { Chip } from "./chips.ts";
import {
  DOWN_FOR_S,
  INTERVAL_S,
  P90_S,
  TRAFFIC_RPS,
  alertView,
  clampFailing,
  counterTotal,
  ratioPct,
  upNow,
} from "./monitoring-prometheus-scrape.ts";

/** The live numbers of each step. `live` is the slider: failing requests among each 3 (0 to 3). */
export function monitoringPrometheusScrapeChips(step: number, live: unknown): readonly Chip[] {
  const failing = clampFailing(live);
  const up = upNow(step);
  const upChip: Chip = { label: { en: "up", bn: "আপ (up)" }, value: up === null ? "–" : `${up}`, icon: "server" };
  const counter: Chip = { label: { en: "Counter", bn: "কাউন্টার" }, value: `${counterTotal(step)}`, icon: "download" };

  if (step === 0) {
    return [counter, { label: { en: "Scrape every", bn: "স্ক্রেপ প্রতি" }, value: `${INTERVAL_S} s`, icon: "clock" }];
  }
  if (step <= 2) return [counter, upChip];
  if (step === 3) {
    return [counter, upChip, { label: { en: "Rate", bn: "রেট" }, value: `${TRAFFIC_RPS} req/s`, icon: "clock" }];
  }
  if (step === 4) {
    return [
      counter,
      upChip,
      { label: { en: "Rate", bn: "রেট" }, value: `${TRAFFIC_RPS} req/s`, icon: "clock" },
      { label: { en: "p90", bn: "p90 কোয়ান্টাইল" }, value: `${P90_S} s`, icon: "ttl" },
    ];
  }
  if (step <= 6) {
    const alert = alertView(step, failing);
    return [
      { label: { en: "Error ratio", bn: "এরর অনুপাত" }, value: `${ratioPct(failing)} %`, icon: "hops" },
      { label: { en: "Failing", bn: "ব্যর্থ" }, value: `${failing} / ${TRAFFIC_RPS}`, icon: "globe" },
      upChip,
      { label: { en: "Alert", bn: "অ্যালার্ট" }, value: alert.state === "inactive" ? "–" : alert.state, icon: "ttl" },
    ];
  }
  return [counter, upChip, { label: { en: "Down for", bn: "বন্ধ ছিল" }, value: `${DOWN_FOR_S} s`, icon: "clock" }];
}
