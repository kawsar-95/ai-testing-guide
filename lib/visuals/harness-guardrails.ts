/**
 * The data behind the guardrails visual (components/visuals/HarnessGuardrailsStage.tsx).
 *
 * The page names four places for a check in the OpenAI Agents SDK: the input of the first agent,
 * before a function tool runs, after a function tool runs, and the final output. An input
 * guardrail runs in parallel with the agent by default (run_in_parallel=True); with False it
 * completes before the agent starts, so a tripwire means no tokens and no tools. A tool with
 * needs_approval pauses the run until a person approves or rejects.
 *
 * Numbers NOT on the page (example numbers only): the 300 tokens an agent spends while a parallel
 * input check is still running. The page gives no token count. Everything else is a count of
 * things the page names (4 layers, 1 pending call, 1 tool call).
 */

export type NodeId = "user" | "input" | "agent" | "tool" | "person";
export type LinkId = "in" | "check" | "tool" | "approve" | "reply";
export type LinkState = "idle" | "request" | "response" | "skipped";

export const NODE_IDS: readonly NodeId[] = ["user", "input", "agent", "tool", "person"];
export const LINK_IDS: readonly LinkId[] = ["in", "check", "tool", "approve", "reply"];

/** The four places of a check, in the order a request meets them (input, tool before, tool after, output). */
export const LAYERS = ["input", "tool-before", "tool-after", "output"] as const;
export const CHECKS_TOTAL = LAYERS.length;

/** EXAMPLE number: tokens the agent spends while a parallel input check is still running. */
export const EXAMPLE_PARALLEL_TOKENS = 300;

/** The SDK default is run_in_parallel=True. */
export const DEFAULT_PARALLEL = true;

/** Tokens spent before the tripwire halts the agent. Sequential: the agent never starts, so 0. */
export function tokensBeforeHalt(parallel: boolean): number {
  return parallel ? EXAMPLE_PARALLEL_TOKENS : 0;
}

/** Step 2 is the one where the input check trips; every other step shows a request that passes. */
export const TRIP_STEP = 2;

/** Checks passed by the request shown at each step (of 4 layers). */
const CHECKS_BY_STEP = [1, 1, 0, 2, 4, 2, 2, 1] as const;
export function checksPassed(step: number): number {
  return CHECKS_BY_STEP[clamp(step)] ?? 0;
}

/** Tool calls that actually ran. Only step 4 lets the tool run. */
const TOOL_RUNS_BY_STEP = [0, 0, 0, 0, 1, 0, 0, 0] as const;
export function toolRuns(step: number): number {
  return TOOL_RUNS_BY_STEP[clamp(step)] ?? 0;
}

/** Calls waiting for a person: one while the run is paused (step 5), none after the decision. */
export function pendingApprovals(step: number): number {
  return clamp(step) === 5 ? 1 : 0;
}

/** The result of the input check at a step: passes, trips (step 2) or not shown. */
export function inputBadge(step: number): "pass" | "fail" {
  return clamp(step) === TRIP_STEP ? "fail" : "pass";
}

/** What the agent is doing at a step. */
export type AgentState = "off" | "waiting" | "running" | "halted" | "paused";
export function agentState(step: number, parallel: boolean): AgentState {
  const s = clamp(step);
  if (s === 0) return "off";
  if (s === 1) return parallel ? "running" : "waiting";
  if (s === TRIP_STEP) return parallel ? "halted" : "off";
  if (s === 5 || s === 6) return "paused";
  return "running";
}

/** Nodes the request has reached at a step. */
export function reachedNodes(step: number, parallel: boolean): readonly NodeId[] {
  const s = clamp(step);
  if (s === 0) return ["user", "input"];
  if (s === 1 || s === TRIP_STEP) return parallel ? ["user", "input", "agent"] : ["user", "input"];
  if (s === 3 || s === 4) return ["user", "input", "agent", "tool"];
  if (s === 5 || s === 6) return ["user", "input", "agent", "person"];
  return ["user", "input", "agent"];
}

/** The node the step is about. */
const ACTIVE: readonly NodeId[] = ["input", "input", "input", "tool", "user", "person", "person", "agent"];
export function activeNode(step: number): NodeId {
  return ACTIVE[clamp(step)] ?? "input";
}

/** The state of each link at a step. */
export function linkStates(step: number, parallel: boolean): Record<LinkId, LinkState> {
  const s = clamp(step);
  const base: Record<LinkId, LinkState> = { in: "idle", check: "idle", tool: "idle", approve: "idle", reply: "idle" };
  if (s === 0) return { ...base, in: "request" };
  if (s === 1) return { ...base, in: "response", check: parallel ? "request" : "idle" };
  if (s === TRIP_STEP) return { ...base, in: "response", check: parallel ? "request" : "skipped" };
  if (s === 3) return { ...base, in: "response", check: "response", tool: "request" };
  if (s === 4) return { ...base, in: "response", check: "response", tool: "response", reply: "response" };
  if (s === 5) return { ...base, in: "response", check: "response", approve: "request" };
  if (s === 6) return { ...base, in: "response", check: "response", approve: "response", tool: "skipped" };
  return { ...base, in: "response", check: "response", tool: "skipped" };
}

/** The links a dot travels along at a step (none with reduced motion; the caller decides). */
export function movingLinks(step: number, parallel: boolean): readonly LinkId[] {
  const s = clamp(step);
  if (s === 0) return ["in"];
  if (s === 1 || s === TRIP_STEP) return parallel ? ["check"] : [];
  if (s === 3) return ["tool"];
  if (s === 4) return ["tool", "reply"];
  if (s === 5) return ["approve"];
  if (s === 6) return ["approve"];
  return [];
}

function clamp(step: number): number {
  return Math.max(0, Math.min(Math.trunc(step) || 0, 7));
}
