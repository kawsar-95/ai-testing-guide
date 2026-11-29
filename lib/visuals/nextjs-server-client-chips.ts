import type { Chip } from "./chips.ts";
import { BUTTONS, SECRETS_EXPOSED, bundleKbAt, interactiveAt } from "./nextjs-server-client.ts";

/** The live numbers of each step. `live` is the switch (true = the counter has "use client"); the stage starts with true. */
export function nextjsServerClientChips(step: number, live: unknown): readonly Chip[] {
  const client = typeof live === "boolean" ? live : true;
  return [
    { label: { en: "JS bundle", bn: "JS বান্ডল" }, value: `${bundleKbAt(step, client)} KB`, icon: "download" },
    { label: { en: "Interactive", bn: "ইন্টারঅ্যাক্টিভ" }, value: `${interactiveAt(step, client)} / ${BUTTONS}`, icon: "globe" },
    { label: { en: "Secrets exposed", bn: "প্রকাশ পাওয়া secret" }, value: `${SECRETS_EXPOSED}`, icon: "server" },
  ];
}
