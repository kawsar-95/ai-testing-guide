/**
 * The data behind the MCP visual (components/visuals/McpStage.tsx).
 *
 * The page shows a host with one client for each server: a files server (local, stdio), a GitHub
 * server (remote, Streamable HTTP) and a database server (remote, Streamable HTTP). The client
 * sends `tools/list`, then `tools/call`. The page gives NO count of tools: "4 tools for each
 * server" is an EXAMPLE number. The chips and the stage take every number from these rules.
 */

export type ServerId = "files" | "github" | "database";

export type ServerInfo = { id: ServerId; transport: "stdio" | "HTTP"; local: boolean };

/** The three servers of the page's picture, in order. */
export const SERVERS: readonly ServerInfo[] = [
  { id: "files", transport: "stdio", local: true },
  { id: "github", transport: "HTTP", local: false },
  { id: "database", transport: "HTTP", local: false },
];

export const MIN_SERVERS = 1;
export const MAX_SERVERS = SERVERS.length;
export const DEFAULT_SERVERS = SERVERS.length;

/** EXAMPLE number: the page does not say how many tools a server offers. */
export const TOOLS_PER_SERVER = 4;

/** The step where each thing first happens. */
export const STEP_CLIENTS = 1;
export const STEP_LIST = 2;
export const STEP_PICK = 3;
export const STEP_CONSENT = 4;
export const STEP_CALL = 5;
export const STEP_RESULT = 6;

export function clampServers(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : DEFAULT_SERVERS;
  return Math.max(MIN_SERVERS, Math.min(MAX_SERVERS, v));
}

/** The host creates one client for each server. */
export function clientsFor(servers: number): number {
  return clampServers(servers);
}

export function clientsShown(step: number, servers: number): number {
  return step >= STEP_CLIENTS ? clientsFor(servers) : 0;
}

/** Tools the host can see: the sum of the tools of every server, once the lists are back. */
export function toolsVisible(step: number, servers: number): number {
  return step >= STEP_LIST ? clampServers(servers) * TOOLS_PER_SERVER : 0;
}

/** Request and answer pairs so far: one `tools/list` for each client, then one `tools/call`. */
export function roundTrips(step: number, servers: number): number {
  return (step >= STEP_LIST ? clampServers(servers) : 0) + (step >= STEP_RESULT ? 1 : 0);
}
