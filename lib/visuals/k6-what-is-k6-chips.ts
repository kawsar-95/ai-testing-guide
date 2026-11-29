import type { Chip } from "./chips.ts";
import { IMPORTS, PROTOCOLS, SCRIPT_FILES, asChoice, protocolsShown, requestsSent } from "./k6-what-is-k6.ts";

/** The live numbers of each step. `live` is the import choice: "http", "fs" or "npm" (starts "http"). */
export function k6WhatIsK6Chips(step: number, live: unknown): readonly Chip[] {
  const choice = asChoice(live);
  const chips: Chip[] = [{ label: { en: "Script files", bn: "স্ক্রিপ্ট ফাইল" }, value: `${SCRIPT_FILES}`, icon: "download" }];
  if (step >= 2) chips.push({ label: { en: "Import", bn: "ইমপোর্ট" }, value: IMPORTS[choice].name, icon: "globe" });
  chips.push({ label: { en: "Requests sent", bn: "পাঠানো অনুরোধ" }, value: `${requestsSent(step, choice)}`, icon: "server" });
  if (protocolsShown(step)) chips.push({ label: { en: "Protocols", bn: "প্রোটোকল" }, value: `${PROTOCOLS.length}`, icon: "hops" });
  return chips;
}
