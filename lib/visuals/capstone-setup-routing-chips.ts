import type { Chip } from "./chips.ts";
import { stateAt } from "./capstone-setup-routing.ts";

/** The live numbers of each step. `live` is the memory switch (true = keep the saved order_id); it starts on. */
export function capstoneSetupRoutingChips(step: number, live: unknown): readonly Chip[] {
  const keep = typeof live === "boolean" ? live : true;
  const s = stateAt(step, keep);
  return [
    { label: { en: "Branch chosen", bn: "বেছে নেওয়া শাখা" }, value: s.branch ?? "—", icon: "hops" },
    { label: { en: "order_id in state", bn: "state-এ order_id" }, value: s.orderId ?? "empty", icon: "server" },
    { label: { en: "Tool calls logged", bn: "লগ করা টুল কল" }, value: `${s.toolCalls}`, icon: "clock" },
    { label: { en: "Chunks merged", bn: "মেশানো চাঙ্ক" }, value: `${s.chunks}`, icon: "download" },
  ];
}
