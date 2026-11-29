import type { Chip } from "./chips.ts";
import { DEAD_S, MAX_TICKS, PING_S, ticks, waitDays } from "./whatsapp.ts";

/** The live numbers of each step. `live` is the switch for B (true = online); the stage starts online. */
export function whatsappChips(step: number, live: unknown): readonly Chip[] {
  const online = typeof live === "boolean" ? live : true;
  const days = waitDays(online);
  return [
    { label: { en: "Ticks", bn: "টিক" }, value: `${ticks(step, online)} / ${MAX_TICKS}`, icon: "hops" },
    { label: { en: "Waits for B", bn: "B-এর জন্য অপেক্ষা" }, value: days === 0 ? "0 d" : `≤ ${days} d`, icon: "ttl" },
    { label: { en: "Ping / dead", bn: "পিং / মৃত" }, value: `${PING_S} s / ${DEAD_S} s`, icon: "clock" },
  ];
}
