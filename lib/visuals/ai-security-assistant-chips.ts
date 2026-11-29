import type { Chip } from "./chips.ts";
import { asVerify, claimsMade, falseInReport, provenCount, SECRETS_SENT, unseenCommands } from "./ai-security-assistant.ts";

/** The live numbers of each step. `live` is the verify switch (true = you reproduce each claim; default true). */
export function aiSecurityAssistantChips(step: number, live: unknown): readonly Chip[] {
  const verify = asVerify(live);
  const chips: Chip[] = [
    { label: { en: "Claims proven", bn: "প্রমাণিত দাবি" }, value: `${provenCount(step, verify)} / ${claimsMade(step)}`, icon: "download" },
    { label: { en: "Secrets sent", bn: "পাঠানো secret" }, value: `${SECRETS_SENT}`, icon: "server" },
  ];
  if (step >= 3) chips.push({ label: { en: "False in report", bn: "রিপোর্টে ভুয়া" }, value: `${falseInReport(step, verify)}`, icon: "globe" });
  if (step >= 7) chips.push({ label: { en: "Commands unseen", bn: "না-দেখা command" }, value: `${unseenCommands(step, verify)}`, icon: "hops" });
  return chips;
}
