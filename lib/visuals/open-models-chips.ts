import type { Chip } from "./chips.ts";
import { PORT, cloudLinks, leavingSoFar } from "./open-models.ts";

/** The live numbers of each step. `live` is the switch (true = the model runs via cloud sign-in); the stage starts local. */
export function openModelsChips(step: number, live: unknown): readonly Chip[] {
  const cloud = typeof live === "boolean" ? live : false;
  return [
    { label: { en: "Left the machine", bn: "মেশিনের বাইরে গেছে" }, value: `${leavingSoFar(step, cloud)}`, icon: "globe" },
    { label: { en: "Cloud links", bn: "ক্লাউড লিংক" }, value: `${cloudLinks(step, cloud)}`, icon: "hops" },
    { label: { en: "Local port", bn: "লোকাল পোর্ট" }, value: `${PORT}`, icon: "server" },
  ];
}
