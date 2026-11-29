/**
 * The data behind the agent-architecture-tools visual (components/visuals/AgentArchitectureToolsStage.tsx).
 *
 * From the page: the reference agent has five tools; send_email and cancel_order change the world.
 * The state has three parts (goal, messages, facts). A node that picks between two tools needs a
 * test for each branch plus a test for the case where neither fits. send_email needs an approval step.
 * EXAMPLE NUMBERS (not on the page): 10 vague prompts, 3 of which make the agent call send_email.
 */

export type ToolId = "search_web" | "query_database" | "calculate" | "send_email" | "cancel_order";

export const TOOL_IDS: readonly ToolId[] = ["search_web", "query_database", "calculate", "send_email", "cancel_order"];

/** Page: the first three return something, the last two change the world. */
export const WORLD_CHANGING: readonly ToolId[] = ["send_email", "cancel_order"];

export const STATE_PARTS: readonly string[] = ["goal", "messages", "facts"];

/** Example: how many vague prompts the test runs, and how many of them make the agent call send_email. */
export const VAGUE_PROMPTS = 10;
export const EMAIL_PROMPTS = 3;

/** Example: a node that picks between two tools (search_web, query_database). */
export const BRANCHES = 2;

export function isWorldChanging(id: ToolId): boolean {
  return WORLD_CHANGING.includes(id);
}

export function readOnlyCount(): number {
  return TOOL_IDS.length - WORLD_CHANGING.length;
}

/** The approval gate is added at step 5 (0-based); before that nothing stands in front of send_email. */
export const GATE_STEP = 5;

export function gateActive(step: number, approval: boolean): boolean {
  return step >= GATE_STEP && approval;
}

/** Emails that really went out at a step. One at step 2; with no gate, all the example prompts that trigger one. */
export function emailsSent(step: number, approval: boolean): number {
  if (step < 2) return 0;
  if (gateActive(step, approval)) return 0;
  return step === 2 ? 1 : EMAIL_PROMPTS;
}

/** Tests needed for a decision node: one for each branch, plus one for the case where neither fits. */
export function testsNeeded(): number {
  return BRANCHES + 1;
}

/** The not-called test (assert the mailbox is empty) passes only when the gate holds the call. */
export function notCalledTestPasses(step: number, approval: boolean): boolean {
  return emailsSent(step, approval) === 0;
}
