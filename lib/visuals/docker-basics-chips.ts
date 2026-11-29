import type { Chip } from "./chips.ts";
import { dataLeftKb, imageMb, totalLayers, readOnlyLayers, writableLayers, writableKb } from "./docker-basics.ts";

/** The live numbers of each step. `live` is the volume switch (true = a volume is mounted); it starts off. */
export function dockerBasicsChips(step: number, live: unknown): readonly Chip[] {
  const volume = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Layers", bn: "লেয়ার" }, value: `${readOnlyLayers(step)} + ${writableLayers(step)}`, icon: "server" },
  ];
  if (step >= 1 && step < 6) chips.push({ label: { en: "Image size", bn: "ইমেজের আকার" }, value: `${imageMb()} MB`, icon: "download" });
  if (step >= 3) chips.push({ label: { en: "Writable data", bn: "লেখা ডেটা" }, value: `${writableKb(step, volume)} KB` });
  if (step >= 6) chips.push({ label: { en: "Data left", bn: "বাকি ডেটা" }, value: `${dataLeftKb(step, volume)} KB` });
  return chips.length > 4 ? chips.slice(0, 4) : chips;
}

export { totalLayers };
