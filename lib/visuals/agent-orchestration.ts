/**
 * The data behind the agent-orchestration visual (components/visuals/AgentOrchestrationStage.tsx).
 *
 * The page names five workflow patterns (prompt chaining, routing, parallelization,
 * orchestrator-workers, evaluator-optimizer), says that one well-built call is often enough,
 * that multi-agent systems used about 15 times the tokens of a chat (agents about 4 times),
 * and that a tester should count calls per task, set a budget and alert when a run goes over.
 *
 * EXAMPLE NUMBERS (not on the page): every model call takes 2 s, merging in code costs 0 s,
 * the evaluator passes on round 2, and the call budget is 8. They show the shape of the cost.
 */

export type NodeId = "laptop" | "hub" | "A" | "B" | "C";
export type Kind = "single" | "chain" | "routing" | "parallel" | "orchestrator" | "evaluator" | "budget";

/** Example: seconds for one model call. */
export const CALL_S = 2;
/** Example: the branch the router picks. */
export const ROUTE_TO: NodeId = "A";
/** Example: the evaluator accepts the draft on this round. */
export const EVAL_ROUNDS = 2;
/** Example: the call budget of a run. */
export const BUDGET_CALLS = 8;
/** From the page: tokens used compared with a chat. */
export const TOKENS_AGENT_X = 4;
export const TOKENS_MULTI_X = 15;

export const KIND_BY_STEP: readonly Kind[] = ["single", "chain", "routing", "parallel", "orchestrator", "evaluator", "budget"];

export function kindAt(step: number): Kind {
  return KIND_BY_STEP[Math.max(0, Math.min(step, KIND_BY_STEP.length - 1))] ?? "single";
}

export type Call = { node: NodeId; start: number; end: number };

function call(node: NodeId, start: number): Call {
  return { node, start, end: start + CALL_S };
}

/** Writer and checker take turns, `n` calls in all. */
function loop(n: number): Call[] {
  return Array.from({ length: n }, (_, i) => call(i % 2 === 0 ? "A" : "B", i * CALL_S));
}

/** Only parallelization and orchestrator-workers can run their workers at the same time. */
export function canParallel(kind: Kind): boolean {
  return kind === "parallel" || kind === "orchestrator";
}

/** The model calls of a pattern, with the time each one starts and ends. */
export function callsFor(kind: Kind, parallel: boolean): Call[] {
  const workers: NodeId[] = ["A", "B", "C"];
  switch (kind) {
    case "single":
      return [call("A", 0)];
    case "chain":
      return workers.map((n, i) => call(n, i * CALL_S));
    case "routing":
      return [call("hub", 0), call(ROUTE_TO, CALL_S)];
    case "parallel":
      return workers.map((n, i) => call(n, parallel ? 0 : i * CALL_S));
    case "orchestrator": {
      const parts = workers.map((n, i) => call(n, CALL_S + (parallel ? 0 : i * CALL_S)));
      const end = Math.max(...parts.map((c) => c.end));
      return [call("hub", 0), ...parts, call("hub", end)];
    }
    case "evaluator":
      return loop(EVAL_ROUNDS * 2);
    case "budget":
      return loop(BUDGET_CALLS);
  }
}

export function callCount(kind: Kind, parallel: boolean): number {
  return callsFor(kind, parallel).length;
}

/** Seconds from the first start to the last end. */
export function totalSeconds(kind: Kind, parallel: boolean): number {
  return Math.max(0, ...callsFor(kind, parallel).map((c) => c.end));
}

export function callsOf(kind: Kind, parallel: boolean, node: NodeId): Call[] {
  return callsFor(kind, parallel).filter((c) => c.node === node);
}

/** A short text for the windows of one node: "2–4 s", "0–2, 8–10 s" or "4 × 2 s". */
export function windowText(calls: readonly Call[]): string | null {
  if (calls.length === 0) return null;
  if (calls.length > 2) return `${calls.length} × ${CALL_S} s`;
  return `${calls.map((c) => `${c.start}–${c.end}`).join(", ")} s`;
}

export type Edge = { from: NodeId; to: NodeId; state: "go" | "skip" | "back"; pill?: boolean; ret?: boolean; bend?: number };

/** The arrows of a pattern. `ret` means the result also comes back along the arrow. */
export function edgesFor(kind: Kind): readonly Edge[] {
  switch (kind) {
    case "single":
      return [{ from: "laptop", to: "A", state: "go", pill: true, bend: -0.2 }];
    case "chain":
      return [
        { from: "laptop", to: "A", state: "go", pill: true, bend: -0.2 },
        { from: "A", to: "B", state: "go", pill: true },
        { from: "B", to: "C", state: "go", pill: true },
      ];
    case "routing":
      return [
        { from: "laptop", to: "hub", state: "go", pill: true },
        { from: "hub", to: "A", state: "go", pill: true },
        { from: "hub", to: "B", state: "skip" },
        { from: "hub", to: "C", state: "skip" },
      ];
    case "parallel":
    case "orchestrator":
      return [
        { from: "laptop", to: "hub", state: "go" },
        { from: "hub", to: "A", state: "go", pill: true, ret: true },
        { from: "hub", to: "B", state: "go", pill: true, ret: true },
        { from: "hub", to: "C", state: "go", pill: true, ret: true },
      ];
    case "evaluator":
    case "budget":
      return [
        { from: "laptop", to: "A", state: "go", bend: -0.2 },
        { from: "A", to: "B", state: "go", bend: 0.25 },
        { from: "B", to: "A", state: "back", bend: 0.25 },
        { from: "B", to: "hub", state: "go" },
      ];
  }
}
