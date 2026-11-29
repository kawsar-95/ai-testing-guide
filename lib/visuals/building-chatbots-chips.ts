import type { Chip } from "./chips.ts";
import { itemsSent, tokensSent, turnAt, windowPercent } from "./building-chatbots.ts";

/** The live numbers of each step. `live` is the trimming switch (true = on); the stage starts with trimming on. */
export function buildingChatbotsChips(step: number, live: unknown): readonly Chip[] {
  const trim = typeof live === "boolean" ? live : true;
  return [
    { label: { en: "Turn", bn: "পালা" }, value: `${turnAt(step)}`, icon: "hops" },
    { label: { en: "Messages sent", bn: "পাঠানো মেসেজ" }, value: `${itemsSent(step, trim)}`, icon: "download" },
    { label: { en: "Tokens (example)", bn: "টোকেন (উদাহরণ)" }, value: `${tokensSent(step, trim)}`, icon: "clock" },
    { label: { en: "Window used", bn: "উইন্ডো ভরা" }, value: `${windowPercent(step, trim)}%`, icon: "server" },
  ];
}
