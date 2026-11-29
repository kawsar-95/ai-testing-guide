/**
 * The data behind the "act with tools" visual (components/visuals/AiAgentsActWithToolsStage.tsx).
 *
 * From the page: the model returns tool_use blocks, the harness runs the tools, and each
 * tool_use needs one tool_result (a failed run comes back with is_error: true). Read-only tools
 * may run together, tools that change state run one after another.
 * EXAMPLE NUMBERS (not on the page): the run times below, and the ids toolu_01 / toolu_02
 * (the page shows toolu_01). The three tools and the HTTP 500 are from the page's invented example.
 */

export type ToolId = "get_ci_log" | "query_bugs" | "web_search";
export const TOOL_IDS: readonly ToolId[] = ["get_ci_log", "query_bugs", "web_search"];
export const TOOL_KIND: Readonly<Record<ToolId, "client" | "mcp" | "server">> = { get_ci_log: "client", query_bugs: "mcp", web_search: "server" };

/** Example run time of each tool, in ms. */
export const EXAMPLE_MS: Readonly<Record<ToolId, number>> = { get_ci_log: 400, query_bugs: 300, web_search: 500 };
export const CALL_IDS: readonly string[] = ["toolu_01", "toolu_02"];

export const STEP_COUNT = 8;

export type Status = "idle" | "asked" | "running" | "waiting" | "done" | "failed" | "unsent";
export type SlotState = "pending" | "ok" | "error" | "missing";
export type ToolLink = "idle" | "run" | "ok" | "fail" | "wait";

function clamp(step: number): number {
  return Math.max(0, Math.min(Math.trunc(step) || 0, STEP_COUNT - 1));
}

/** The tools the model asks for in its response at a step. */
export function callsAt(step: number): readonly ToolId[] {
  const s = clamp(step);
  if (s === 0) return [];
  return s <= 3 ? ["get_ci_log"] : ["get_ci_log", "query_bugs"];
}

/** One tool_result is needed for each tool_use. */
export function resultsNeeded(step: number): number {
  return callsAt(step).length;
}

/** The result slots (one for each call) at a step. */
export function slotsAt(step: number): readonly SlotState[] {
  const s = clamp(step);
  if (s === 3) return ["ok"];
  if (s === 5) return ["ok", "ok"];
  if (s === 6) return ["error", "ok"];
  if (s === 7) return ["missing", "ok"];
  return callsAt(s).map((): SlotState => "pending");
}

export function resultsSent(step: number): number {
  return slotsAt(step).filter((x) => x === "ok" || x === "error").length;
}

export function errorsAt(step: number): number {
  return slotsAt(step).filter((x) => x === "error").length;
}

export function missingAt(step: number): number {
  return slotsAt(step).filter((x) => x === "missing").length;
}

/** `parallel` is true for read-only tools (run together), false for tools that change things. */
export function runMs(parallel: boolean): number {
  const times = [EXAMPLE_MS.get_ci_log, EXAMPLE_MS.query_bugs];
  return parallel ? Math.max(...times) : times.reduce((a, b) => a + b, 0);
}

export function statusAt(tool: ToolId, step: number, parallel: boolean): Status {
  const s = clamp(step);
  if (tool === "get_ci_log") {
    return ["idle", "asked", "running", "done", "asked", "running", "failed", "unsent"][s] as Status;
  }
  if (tool === "query_bugs") {
    if (s <= 3) return "idle";
    if (s === 4) return "asked";
    if (s === 5) return parallel ? "running" : "waiting";
    return "done";
  }
  return "idle";
}

export type Flow = { modelToHarness: boolean; harnessToModel: "none" | "tools" | "results"; tools: Readonly<Record<ToolId, ToolLink>> };

export function flowAt(step: number, parallel: boolean): Flow {
  const s = clamp(step);
  const tools: Record<ToolId, ToolLink> = { get_ci_log: "idle", query_bugs: "idle", web_search: "idle" };
  if (s === 2) tools.get_ci_log = "run";
  if (s === 3) tools.get_ci_log = "ok";
  if (s === 5) {
    tools.get_ci_log = "run";
    tools.query_bugs = parallel ? "run" : "wait";
  }
  if (s === 6) {
    tools.get_ci_log = "fail";
    tools.query_bugs = "ok";
  }
  if (s === 7) {
    tools.get_ci_log = "ok";
    tools.query_bugs = "ok";
  }
  return {
    modelToHarness: s === 1 || s === 4,
    harnessToModel: s === 0 ? "tools" : s === 3 || s >= 5 ? "results" : "none",
    tools,
  };
}
