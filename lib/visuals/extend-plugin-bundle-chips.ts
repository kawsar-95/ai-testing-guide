import type { Chip } from "./chips.ts";
import { TOTAL_COMPONENTS, componentsInstalled, contextItems, parseNaming, toolFound } from "./extend-plugin-bundle.ts";

/** The live numbers of each step. `live` is the tool name switch ("short" or "full"). */
export function extendPluginBundleChips(step: number, live: unknown): readonly Chip[] {
  const naming = parseNaming(live);
  const chips: Chip[] = [
    { label: { en: "Components", bn: "অংশ" }, value: `${componentsInstalled(step)} / ${TOTAL_COMPONENTS}`, icon: "download" },
  ];
  if (step >= 5) chips.push({ label: { en: "In context", bn: "কনটেক্সটে" }, value: `${contextItems(step)}`, icon: "globe" });
  if (step >= 6) chips.push({ label: { en: "Tool call", bn: "টুল কল" }, value: toolFound(naming) ? "✓" : "✗", icon: "server" });
  return chips;
}
