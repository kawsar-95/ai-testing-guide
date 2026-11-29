import type { Chip } from "./chips.ts";
import { audioFiles, formatAt, GATE_TOTAL, gatesPassed, isPublished, unlabelledPublic } from "./voice-and-avatars-consent.ts";

/** The live numbers of each step. `live` is the consent switch (true = the person gave consent); it starts on. */
export function voiceAndAvatarsConsentChips(step: number, live: unknown): readonly Chip[] {
  const consent = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "Checks passed", bn: "পাস করা চেক" }, value: `${gatesPassed(step, consent)} / ${GATE_TOTAL}`, icon: "hops" },
    { label: { en: "Audio files", bn: "অডিও ফাইল" }, value: `${audioFiles(step, consent)}`, icon: "download" },
  ];
  const format = formatAt(step, consent);
  if (format) chips.push({ label: { en: "Format", bn: "ফরম্যাট" }, value: format, icon: "server" });
  if (isPublished(step, consent)) chips.push({ label: { en: "Public, no label", bn: "লেবেল ছাড়া" }, value: `${unlabelledPublic(step, consent)}`, icon: "globe" });
  return chips;
}
