/**
 * The data behind the working-memory visual (components/visuals/WorkingMemoryStage.tsx).
 *
 * The page says what fills the context window (system prompt, messages, tool results, tool
 * definitions), that the window grows with each step, and that input plus max_tokens above the
 * window ends in a stop reason. It states NO token numbers. Every number below is an EXAMPLE
 * for the picture ("example numbers"), not a measured value or a real model limit.
 */

/** Example size of the context window, in tokens. */
export const WINDOW = 200_000;
/** Example tokens of the system prompt. */
export const SYSTEM = 3_000;
/** Example tokens of the tool definitions: a few tools, or many tools. */
export const TOOLS_FEW = 4_000;
export const TOOLS_MANY = 24_000;
/** Example tokens of the tester's first message (it holds the early rule). */
export const FIRST_MESSAGE = 500;
/** Example tokens of the early rule "Do not change the test data file". */
export const RULE_TOKENS = 100;
/** Example tokens that one agent step adds: its message, and the tool result. */
export const MESSAGE_PER_STEP = 1_500;
export const RESULT_PER_STEP = 3_500;
/** Example room that the request keeps for the answer (max_tokens). */
export const MAX_TOKENS = 8_000;

/** Last step (0-based) of the visual. Step 6 is the new session. */
export const LAST_STEP = 6;
export const NEW_SESSION_STEP = 6;

/** Example: how many agent steps (tool calls with results) the window holds at each step. */
export const AGENT_STEPS: readonly number[] = [0, 2, 2, 10, 22, 34, 0];

export type Parts = { system: number; tools: number; messages: number; results: number };

function clampStep(step: number): number {
  return Math.max(0, Math.min(Math.trunc(step), LAST_STEP));
}

export function agentSteps(step: number): number {
  return AGENT_STEPS[clampStep(step)] ?? 0;
}

/** The parts of one request at a step. `many` = many tool definitions. */
export function parts(step: number, many: boolean): Parts {
  const n = agentSteps(step);
  return {
    system: SYSTEM,
    tools: many ? TOOLS_MANY : TOOLS_FEW,
    messages: FIRST_MESSAGE + n * MESSAGE_PER_STEP,
    results: n * RESULT_PER_STEP,
  };
}

/** Tokens used = system + tools + messages + tool results (the `usage` of the request). */
export function usedTokens(step: number, many: boolean): number {
  const p = parts(step, many);
  return p.system + p.tools + p.messages + p.results;
}

/** Free space = window size minus used (never below 0). */
export function freeTokens(step: number, many: boolean): number {
  return Math.max(0, WINDOW - usedTokens(step, many));
}

/** The page's rule: the request fits if used + max_tokens is not more than the window. */
export function fits(step: number, many: boolean): boolean {
  return usedTokens(step, many) + MAX_TOKENS <= WINDOW;
}

/** Tool definitions share of the used tokens, as a whole percent. */
export function toolsShare(step: number, many: boolean): number {
  return Math.round((parts(step, many).tools / usedTokens(step, many)) * 100);
}

/** Is the early rule in the window? Not in the new session. */
export function ruleInWindow(step: number): boolean {
  return clampStep(step) < NEW_SESSION_STEP;
}

/** Where the rule starts: after the system prompt and the tool definitions. */
export function ruleOffset(many: boolean): number {
  return SYSTEM + (many ? TOOLS_MANY : TOOLS_FEW);
}

/** Tokens that come after the rule, up to the end of the request (null: no rule in the window). */
export function tokensAfterRule(step: number, many: boolean): number | null {
  if (!ruleInWindow(step)) return null;
  return usedTokens(step, many) - ruleOffset(many) - RULE_TOKENS;
}

/** 177500 -> "177.5k", 4000 -> "4k". */
export function k(tokens: number): string {
  return `${(tokens / 1000).toFixed(1).replace(/\.0$/, "")}k`;
}
