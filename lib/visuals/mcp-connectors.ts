/**
 * The data behind the MCP connectors visual (components/visuals/McpConnectorsStage.tsx).
 *
 * From the page: the host (Claude Code) makes one client for each server. A local server
 * talks over stdio, a remote server over Streamable HTTP. The client first asks for the list
 * (tools/list), then calls a tool (tools/call). The tutorial's advice is the smallest access,
 * such as a read-only database user.
 *
 * EXAMPLE NUMBERS (not on the page): the tool counts of the three servers (6, 4, 3) and the
 * number of rows a delete would remove (12). The rule "a write tool call works only when the
 * database user has write rights" is the usual meaning of a read-only user, shown as an example.
 */

export type ServerId = "playwright" | "tracker" | "database";
export type Transport = "stdio" | "Streamable HTTP";
export type Access = "read-only" | "full";

export type Server = { id: ServerId; transport: Transport; remote: boolean; tools: number };

export const SERVERS: readonly Server[] = [
  { id: "playwright", transport: "stdio", remote: false, tools: 6 },
  { id: "tracker", transport: "Streamable HTTP", remote: true, tools: 4 },
  { id: "database", transport: "stdio", remote: false, tools: 3 },
];

/** Example: rows that a delete tool call removes when the database user may write. */
export const ROWS_DELETED = 12;

/** Servers added by a step: step 1 adds the first, step 2 the second, step 3 the third. */
export function connectedCount(step: number): number {
  return Math.max(0, Math.min(step, SERVERS.length));
}

/** The host makes one client for each connected server. */
export function clientsAt(step: number): number {
  return connectedCount(step);
}

/** Tools the clients have listed so far: nothing until the client asks tools/list (step 4). */
export function toolsListed(step: number): number {
  if (step < 4) return 0;
  return SERVERS.slice(0, connectedCount(step)).reduce((sum, s) => sum + s.tools, 0);
}

export function canWrite(access: Access): boolean {
  return access === "full";
}

/** Rows removed by the delete tool call of step 6. */
export function rowsDeleted(step: number, access: Access): number {
  return step >= 6 && canWrite(access) ? ROWS_DELETED : 0;
}

export function toAccess(live: unknown): Access {
  return live === "full" ? "full" : "read-only";
}
