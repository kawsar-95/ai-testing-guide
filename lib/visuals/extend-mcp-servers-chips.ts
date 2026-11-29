import type { Chip } from "./chips.ts";
import { allDefinitionTokens, connectedCount, fmt, loadedTokens, toolsExposed } from "./extend-mcp-servers.ts";

/** The live numbers of each step. `live` is the slider: how many servers are connected (0 to 4). */
export function extendMcpServersChips(step: number, live: unknown): readonly Chip[] {
  return [
    { label: { en: "Servers", bn: "সার্ভার" }, value: `${connectedCount(step, live)}`, icon: "server" },
    { label: { en: "Tools exposed", bn: "টুল পাওয়া যায়" }, value: `${toolsExposed(step, live)}`, icon: "globe" },
    { label: { en: "Loaded now", bn: "এখন লোড" }, value: `${fmt(loadedTokens(step, live))} tok`, icon: "download" },
    { label: { en: "If all loaded", bn: "সব লোড হলে" }, value: `${fmt(allDefinitionTokens(step, live))} tok`, icon: "clock" },
  ];
}
