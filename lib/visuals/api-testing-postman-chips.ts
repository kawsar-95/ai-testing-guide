import type { Chip } from "./chips.ts";
import { ordersAt, sendsAt, statusAt } from "./api-testing-postman.ts";

/** The live numbers of each step. `live` is the method picked with the buttons (a string such as "POST"). */
export function apiTestingPostmanChips(step: number, live: unknown): readonly Chip[] {
  const status = statusAt(step, live);
  return [
    { label: { en: "Sends", bn: "পাঠানো" }, value: `${sendsAt(step)}`, icon: "hops" },
    { label: { en: "Orders", bn: "অর্ডার" }, value: `${ordersAt(step, live)}`, icon: "server" },
    { label: { en: "Status", bn: "স্ট্যাটাস" }, value: status ? `${status.code}` : "—", icon: "download" },
  ];
}
