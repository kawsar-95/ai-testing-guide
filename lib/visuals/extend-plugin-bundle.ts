/**
 * The data behind the plugin bundle visual (components/visuals/ExtendPluginBundleStage.tsx).
 *
 * The page's example plugin is `qa-toolkit`: 2 skills (find-bug, test-design), 2 agents
 * (qa-agent, sdet-agent), 1 hooks file (hooks/hooks.json) and 2 MCP servers in .mcp.json
 * (atlassian, db). The count of 7 components is taken from that example tree. The page gives
 * no token numbers, so the visual shows none. The chips and the stage take every number from here.
 */

export const PLUGIN_NAME = "qa-toolkit";
export const SERVER_NAME = "atlassian";

/** The parts of the page's example plugin. */
export const COMPONENTS = { skills: 2, agents: 2, hooks: 1, servers: 2 } as const;

export const TOTAL_COMPONENTS = COMPONENTS.skills + COMPONENTS.agents + COMPONENTS.hooks + COMPONENTS.servers;

/** Skills and agents put their names and descriptions in context on each turn (hooks and servers do not). */
export const CONTEXT_ITEMS = COMPONENTS.skills + COMPONENTS.agents;

export const STEP_COUNT = 7;

export type ToolNaming = "short" | "full";

/** The name a plugin agent writes in its `tools` field. */
export function toolNameFor(naming: ToolNaming): string {
  return naming === "full" ? `mcp__plugin_${PLUGIN_NAME}_${SERVER_NAME}__<tool>` : `mcp__${SERVER_NAME}`;
}

/** How the server registers: plugin:<plugin>:<server>. */
export const REGISTERED_AS = `plugin:${PLUGIN_NAME}:${SERVER_NAME}`;

/** Only the full name finds a tool of a plugin server. */
export function toolFound(naming: ToolNaming): boolean {
  return naming === "full";
}

export function parseNaming(live: unknown): ToolNaming {
  return live === "full" ? "full" : "short";
}

/** Components inside the Claude Code session at a step: none until the install (step 2). */
export function componentsInstalled(step: number): number {
  return step >= 2 ? TOTAL_COMPONENTS : 0;
}

/** From step 5 the skill and agent names are counted in context. */
export function contextItems(step: number): number {
  return step >= 5 ? CONTEXT_ITEMS : 0;
}
