/**
 * The data behind the multi-agent QA visual (components/visuals/MultiAgentQaStage.tsx).
 *
 * The page names four agents in a chain: requirement-analyst, test-designer, test-executor and
 * qa-reviewer. Each writes one file for the next (analysis.md, test-cases.md, test-result.md);
 * the reviewer writes nothing and ends with "Gate: PASS" or "Gate: BLOCKED". Each agent ends its
 * report with Status (done | blocked), Output (a path) and Open questions (a count). A blocked
 * status or an open question stops the chain and the main session asks the person.
 * EXAMPLE NUMBER (not on the page): a vague story raises 2 open questions.
 */

export type AgentId = "analyst" | "designer" | "executor" | "reviewer";

export const AGENT_IDS: readonly AgentId[] = ["analyst", "designer", "executor", "reviewer"];

/** The file each agent writes (the reviewer writes none). */
export const OUTPUT_FILE: Readonly<Record<AgentId, string | null>> = {
  analyst: "analysis.md",
  designer: "test-cases.md",
  executor: "test-result.md",
  reviewer: null,
};

export const AGENT_COUNT = AGENT_IDS.length;
export const FILE_COUNT = 3;
/** Example number: open questions an ambiguous story raises. */
export const AMBIGUOUS_QUESTIONS = 2;
/** The last step (0-based) of the visual. */
export const LAST_STEP = 5;

function clampStep(step: number): number {
  return Math.max(0, Math.min(step, LAST_STEP));
}

/** How many agents have run at a step. An ambiguous story stops the chain after the analyst. */
export function agentsRun(step: number, ambiguous: boolean): number {
  if (ambiguous) return 1;
  return [1, 2, 3, 4, 4, 4][clampStep(step)] ?? 4;
}

export function filesWritten(step: number, ambiguous: boolean): number {
  return Math.min(agentsRun(step, ambiguous), FILE_COUNT);
}

export function openQuestions(ambiguous: boolean): number {
  return ambiguous ? AMBIGUOUS_QUESTIONS : 0;
}

/** The status line an agent ends with. */
export function statusOf(id: AgentId, ambiguous: boolean): "done" | "blocked" {
  return ambiguous && id === "analyst" ? "blocked" : "done";
}

/** True when a blocked status or an open question has stopped the chain. */
export function chainStopped(ambiguous: boolean): boolean {
  return statusOf("analyst", ambiguous) === "blocked" || openQuestions(ambiguous) > 0;
}

/** The gate line. It exists only once the reviewer has run (step 4 on), never when the chain stopped. */
export function gateAt(step: number, ambiguous: boolean): "PASS" | null {
  if (chainStopped(ambiguous)) return null;
  return step >= 4 ? "PASS" : null;
}

/** True when a person must act: answer the questions, or approve the post (last step). */
export function needsPerson(step: number, ambiguous: boolean): boolean {
  return chainStopped(ambiguous) || step >= LAST_STEP;
}
