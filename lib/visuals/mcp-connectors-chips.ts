import type { Chip } from "./chips.ts";
import { SERVERS, clientsAt, canWrite, rowsDeleted, toAccess, toolsListed } from "./mcp-connectors.ts";

/** The live numbers of each step. `live` is the database user ("read-only" or "full"); it starts read-only. */
export function mcpConnectorsChips(step: number, live: unknown): readonly Chip[] {
  const access = toAccess(live);
  const chips: Chip[] = [
    { label: { en: "Clients", bn: "ক্লায়েন্ট" }, value: `${clientsAt(step)} / ${SERVERS.length}`, icon: "server" },
    { label: { en: "Tools listed", bn: "তালিকার টুল" }, value: `${toolsListed(step)}`, icon: "download" },
  ];
  if (step >= 3) chips.push({ label: { en: "DB user", bn: "DB ইউজার" }, value: canWrite(access) ? "read + write" : "read-only", icon: "globe" });
  if (step >= 6) chips.push({ label: { en: "Rows deleted", bn: "মোছা সারি" }, value: `${rowsDeleted(step, access)}`, icon: "hops" });
  return chips;
}
