/**
 * The data behind the MCP visual (components/visuals/ExtendMcpServersStage.tsx).
 *
 * From the page: Claude Code adds a server with `claude mcp add`; a remote server can need OAuth
 * sign-in through `/mcp`; the `/mcp` panel shows a tool count for each connected server; DBHub's
 * default tools are `execute_sql` and `search_objects` (2 tools); tool search is on by default,
 * so Claude Code loads tool definitions only when Claude needs them; a tool output over 10,000
 * tokens gives a warning and the default maximum is 25,000 tokens.
 *
 * EXAMPLE NUMBERS (not on the page): the tool counts of Jira (8), Playwright (10) and GitHub (12),
 * 300 tokens for one tool definition, the 200,000-token window, and the result sizes of the Jira
 * ticket (1,500) and the database rows (800). The chips and the stage take every number from here.
 */

export type ServerId = "jira" | "db" | "playwright" | "github";

export const SERVER_IDS: readonly ServerId[] = ["jira", "db", "playwright", "github"];

/** Tools each server exposes. The database's 2 is from the page (DBHub); the rest are examples. */
export const TOOLS: Readonly<Record<ServerId, number>> = { jira: 8, db: 2, playwright: 10, github: 12 };

export const MAX_SERVERS = SERVER_IDS.length;
export const DEFAULT_SERVERS = 2;

/** Example: tokens for one tool definition. */
export const TOKENS_PER_TOOL = 300;
/** Example: the context window, in tokens. */
export const WINDOW_TOKENS = 200000;
/** From the page: a warning above this size of one tool output, and the default maximum. */
export const WARN_TOKENS = 10000;
export const MAX_OUTPUT_TOKENS = 25000;
/** Example: what one result puts into context. */
export const RESULT_TOKENS: Readonly<Record<"jira" | "db", number>> = { jira: 1500, db: 800 };

/** The last step (0-based) of the visual. */
export const LAST_STEP = 7;

/** The live value is the number of servers the slider asks for (0 to 4). */
export function serversFromLive(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : DEFAULT_SERVERS;
  return Math.max(0, Math.min(MAX_SERVERS, n));
}

/** Steps 0 and 1 are about one server (Jira); from step 2 the slider adds more. */
export function serverCap(step: number): number {
  return step < 2 ? 1 : MAX_SERVERS;
}

export function connectedCount(step: number, live: unknown): number {
  return Math.min(serversFromLive(live), serverCap(step));
}

export function connectedIds(step: number, live: unknown): readonly ServerId[] {
  return SERVER_IDS.slice(0, connectedCount(step, live));
}

/** Jira shows "needs authentication" at step 0 and "connected" from step 1. */
export function needsSignIn(step: number): boolean {
  return step < 1;
}

/** Tools exposed by the connected servers (the /mcp tool counts added up). Jira's count shows once it is signed in. */
export function toolsExposed(step: number, live: unknown): number {
  return connectedIds(step, live).reduce((sum, id) => sum + (id === "jira" && needsSignIn(step) ? 0 : TOOLS[id]), 0);
}

/** What loading every definition up front would cost, in tokens. */
export function allDefinitionTokens(step: number, live: unknown): number {
  return toolsExposed(step, live) * TOKENS_PER_TOOL;
}

/** With tool search, only the tools Claude used are loaded: one for Jira (step 4), one for the database (step 5). */
export function loadedTools(step: number, live: unknown): number {
  const n = connectedCount(step, live);
  return (step >= 4 && n >= 1 ? 1 : 0) + (step >= 5 && n >= 2 ? 1 : 0);
}

export function loadedTokens(step: number, live: unknown): number {
  return loadedTools(step, live) * TOKENS_PER_TOOL;
}

/** Tokens of tool results in context at a step. */
export function resultTokens(step: number, live: unknown): number {
  const n = connectedCount(step, live);
  return (step >= 4 && n >= 1 ? RESULT_TOKENS.jira : 0) + (step >= 5 && n >= 2 ? RESULT_TOKENS.db : 0);
}

export function contextTokens(step: number, live: unknown): number {
  return loadedTokens(step, live) + resultTokens(step, live);
}

/** Share of the window, as text with one decimal. */
export function percentOfWindow(tokens: number): string {
  return `${((tokens / WINDOW_TOKENS) * 100).toFixed(1)}%`;
}

/** 9600 -> "9,600" (no locale, so Node and the browser agree). */
export function fmt(n: number): string {
  return `${n}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
