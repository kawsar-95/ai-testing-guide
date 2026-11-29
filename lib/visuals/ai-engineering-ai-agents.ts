/**
 * The data behind the AI agents visual (components/visuals/AiEngineeringAiAgentsStage.tsx).
 *
 * The page names the loop: the app sends the task and the tools, the model answers with
 * stop_reason "tool_use", the app runs the tool and sends a tool_result, and this repeats until
 * stop_reason is "end_turn". Many agents also have a stop rule such as a maximum number of steps;
 * the page's example team uses a maximum of 15 steps. The tool name run_tests is the page's code.
 * The counts of the history (1 message for the task, 2 more for each tool round trip, 1 for the
 * final answer) follow from that message flow. The switch "task cannot be done" follows the
 * page's tester advice: give a task that cannot be done and the agent must stop at the limit.
 */

export const MAX_TURNS = 15;
export const TOOL_NAME = "run_tests";

export type StopReason = "tool_use" | "end_turn";
export type Role = "user" | "tool_use" | "tool_result" | "end_turn";

export type Scene = {
  /** Tool round trips finished (a tool_result was sent back). */
  turns: number;
  /** Messages in the history. */
  messages: number;
  /** The stop_reason of the last response, or null before the first response. */
  stopReason: StopReason | null;
  /** How the loop ended at the last step: with an answer, at the cap, or not yet. */
  ended: "answer" | "cap" | null;
};

export const LAST_STEP = 5;

/** messages = 1 + 2 x turns, before a final answer adds 1. */
export function messagesForTurns(turns: number): number {
  return 1 + 2 * turns;
}

/** The state at a step (0 to 5). `doable` is false when the task cannot be done. */
export function sceneFor(step: number, doable: boolean): Scene {
  const s = Math.max(0, Math.min(step, LAST_STEP));
  if (s === 0) return { turns: 0, messages: 1, stopReason: null, ended: null };
  if (s === 1) return { turns: 0, messages: 2, stopReason: "tool_use", ended: null };
  if (s === 2) return { turns: 0, messages: 2, stopReason: "tool_use", ended: null };
  if (s === 3) return { turns: 1, messages: messagesForTurns(1), stopReason: "tool_use", ended: null };
  if (s === 4) return { turns: 1, messages: 4, stopReason: doable ? "end_turn" : "tool_use", ended: null };
  // The last step: the answer, or the cap.
  if (doable) return { turns: 1, messages: 4, stopReason: "end_turn", ended: "answer" };
  return { turns: MAX_TURNS, messages: messagesForTurns(MAX_TURNS), stopReason: "tool_use", ended: "cap" };
}

/** The most messages a history can hold in this lesson. */
export const MAX_MESSAGES = messagesForTurns(MAX_TURNS);

/** The role of each message of the history, in order. */
export function rolesFor(messages: number, doable: boolean): readonly Role[] {
  const roles: Role[] = [];
  for (let i = 0; i < messages; i++) {
    if (i === 0) roles.push("user");
    else if (i % 2 === 1) roles.push(doable && i === 3 && messages === 4 ? "end_turn" : "tool_use");
    else roles.push("tool_result");
  }
  return roles;
}
