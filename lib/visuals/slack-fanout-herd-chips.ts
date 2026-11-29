import type { Chip } from "./chips.ts";
import { HERD_CLIENTS, dbWritesAt, parseLive, pushes, reconnectRate } from "./slack-fanout-herd.ts";

/** The live numbers of each step. `live` is { members, jitter } from the stage's slider and switch. */
export function slackFanoutHerdChips(step: number, live: unknown): readonly Chip[] {
  const { members, jitter } = parseLive(live);
  if (step >= 6) {
    return [
      { label: { en: "Pushes", bn: "পুশ" }, value: `${pushes(members)}`, icon: "hops" },
      { label: { en: "DB writes", bn: "ডেটাবেসে লেখা" }, value: `${dbWritesAt(step)}`, icon: "download" },
      { label: { en: "Reconnects", bn: "পুনঃসংযোগ" }, value: `${reconnectRate(jitter)} / s`, icon: "clock" },
    ];
  }
  if (step === 5) {
    return [
      { label: { en: "DB writes", bn: "ডেটাবেসে লেখা" }, value: `${dbWritesAt(step)}`, icon: "download" },
      { label: { en: "Offline", bn: "অফলাইন" }, value: `${HERD_CLIENTS}`, icon: "globe" },
    ];
  }
  const chips: Chip[] = [{ label: { en: "Members", bn: "সদস্য" }, value: `${members}`, icon: "server" }];
  chips.push({ label: { en: "DB writes", bn: "ডেটাবেসে লেখা" }, value: `${dbWritesAt(step)}`, icon: "download" });
  if (step >= 3) chips.push({ label: { en: "Pushes", bn: "পুশ" }, value: `${pushes(members)}`, icon: "hops" });
  return chips;
}
