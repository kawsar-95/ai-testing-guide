import type { Chip } from "./chips.ts";
import { hostChanged, layerFiles, parseMount, storeFiles } from "./docker-volume-vs-writable-layer.ts";

/** The live numbers of each step. `live` is the mount choice ("volume", "bind" or "bind-ro"); the stage starts with the volume. */
export function dockerVolumeVsWritableLayerChips(step: number, live: unknown): readonly Chip[] {
  const mount = parseMount(live);
  return [
    { label: { en: "Layer files", bn: "লেয়ারের ফাইল" }, value: `${layerFiles(step)}`, icon: "server" },
    { label: { en: "Mount files", bn: "মাউন্টের ফাইল" }, value: `${storeFiles(step, mount)}`, icon: "download" },
    { label: { en: "Host changed", bn: "হোস্ট বদলেছে" }, value: `${hostChanged(step, mount)}`, icon: "globe" },
  ];
}
