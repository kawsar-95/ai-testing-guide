import type { Chip } from "./chips.ts";
import { DEFAULT_SERVERS, clampServers, clientsShown, roundTrips, toolsVisible } from "./mcp.ts";

/** The live numbers of each step. `live` is the number of servers from the slider (1 to 3). */
export function mcpChips(step: number, live: unknown): readonly Chip[] {
  const servers = clampServers(typeof live === "number" ? live : DEFAULT_SERVERS);
  return [
    { label: { en: "Servers", bn: "সার্ভার" }, value: `${servers}`, icon: "server" },
    { label: { en: "Clients", bn: "ক্লায়েন্ট" }, value: `${clientsShown(step, servers)}`, icon: "hops" },
    { label: { en: "Tools (example)", bn: "টুল (নমুনা)" }, value: `${toolsVisible(step, servers)}`, icon: "download" },
    { label: { en: "Round trips", bn: "যাওয়া-আসা" }, value: `${roundTrips(step, servers)}`, icon: "clock" },
  ];
}
