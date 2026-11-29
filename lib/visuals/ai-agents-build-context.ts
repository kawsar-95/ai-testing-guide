/**
 * The data behind the "build context" visual (components/visuals/AiAgentsBuildContextStage.tsx).
 *
 * The page says: the context window holds the system prompt, CLAUDE.md, the tool definitions and
 * the history; the window is up to 1M tokens or 200k, depending on the model; compaction replaces
 * older history with a summary, so a rule that lived only in the first prompt may be lost; CLAUDE.md
 * is re-injected on every request; the example runs to compaction at turn 14.
 *
 * EXAMPLE NUMBERS (not on the page, chosen to make turn 14 come out at the default size):
 * every token count below, the 200k limit choice, the 90% compaction threshold, 8k tokens a turn
 * after turn 3, the 6k summary and the 100-token rule. The stage and the chips take all numbers from here.
 */

export const LIMIT = 200_000;
/** Example: compaction starts when the window is more than 90% used. */
export const THRESHOLD = 180_000;

export const SYSTEM = 3_000;
export const CLAUDE_MD = 2_000;
export const TOOLS = 12_000;
/** The first prompt, with the rule in it. */
export const PROMPT = 1_000;
/** The rule "do not edit any test file". */
export const RULE = 100;
/** Example: a small turn (answer, tool call, short result) after turn 3. */
export const PER_TURN = 8_000;
/** Example: the summary that replaces the history. */
export const SUMMARY = 6_000;

/** The slider: the size of one big tool output (the CI log, the source file). */
export const SIZE_MIN = 1_000;
export const SIZE_MAX = 60_000;
export const SIZE_STEP = 1_000;
export const SIZE_DEFAULT = 40_000;

export type Kind = "system" | "claude" | "tools" | "prompt" | "big" | "turns" | "summary";
export type Segment = { kind: Kind; tokens: number };
export type RuleWhere = "prompt" | "risk" | "lost" | "claude";

export const STEP_COUNT = 8;

export function clampSize(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? live : SIZE_DEFAULT;
  return Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(n / SIZE_STEP) * SIZE_STEP));
}

/** Tokens as text: 186000 -> "186k", 23100 -> "23.1k". */
export function fmtK(tokens: number): string {
  const k = tokens / 1000;
  return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
}

/** The parts that are in every request. The rule moves from the prompt to CLAUDE.md. */
export function fixedParts(ruleInClaudeMd: boolean): readonly Segment[] {
  return [
    { kind: "system", tokens: SYSTEM },
    { kind: "claude", tokens: CLAUDE_MD + (ruleInClaudeMd ? RULE : 0) },
    { kind: "tools", tokens: TOOLS },
  ];
}

export function promptTokens(ruleInClaudeMd: boolean): number {
  return PROMPT - (ruleInClaudeMd ? RULE : 0);
}

export function sum(parts: readonly Segment[]): number {
  return parts.reduce((total, p) => total + p.tokens, 0);
}

/** The window before the first compaction, at a turn (1 and up), with the rule in the first prompt. */
export function beforeCompaction(turn: number, size: number, ruleInClaudeMd = false): readonly Segment[] {
  const parts: Segment[] = [...fixedParts(ruleInClaudeMd), { kind: "prompt", tokens: promptTokens(ruleInClaudeMd) }];
  if (turn >= 2) parts.push({ kind: "big", tokens: size });
  if (turn >= 3) parts.push({ kind: "big", tokens: size });
  if (turn > 3) parts.push({ kind: "turns", tokens: (turn - 3) * PER_TURN });
  return parts;
}

export function usedAt(turn: number, size: number, ruleInClaudeMd = false): number {
  return sum(beforeCompaction(turn, size, ruleInClaudeMd));
}

/** The first turn at which the window is more than 90% used. */
export function compactionTurn(size: number, ruleInClaudeMd = false): number {
  for (let turn = 1; turn < 1000; turn++) if (usedAt(turn, size, ruleInClaudeMd) > THRESHOLD) return turn;
  return 1000;
}

/** After compaction: the fixed parts and a short summary in place of the history. */
export function afterCompaction(ruleInClaudeMd: boolean): readonly Segment[] {
  return [...fixedParts(ruleInClaudeMd), { kind: "summary", tokens: SUMMARY }];
}

/** The turn after compaction: the agent reads the big file again. */
export function rereadWindow(size: number): readonly Segment[] {
  return [...afterCompaction(true), { kind: "big", tokens: size }];
}

export type Scene = {
  turn: number;
  segments: readonly Segment[];
  used: number;
  ruleWhere: RuleWhere;
  /** Tokens added by the newest thing at this step (for the note above the harness). */
  added: number;
  /** The used tokens before compaction, only at the compaction step. */
  was: number;
};

/** The window at a step (0 to 7) of the visual, for a size of the big tool output. */
export function sceneFor(step: number, live: unknown): Scene {
  const size = clampSize(live);
  const s = Math.max(0, Math.min(STEP_COUNT - 1, step));
  const full = compactionTurn(size);
  let turn: number;
  let segments: readonly Segment[];
  let ruleWhere: RuleWhere = "prompt";
  let added = 0;
  let was = 0;
  if (s <= 3) {
    turn = s === 3 ? full : s + 1;
    segments = beforeCompaction(turn, size);
    added = s === 0 ? PROMPT : s === 3 ? PER_TURN : size;
  } else if (s <= 5) {
    turn = full;
    segments = afterCompaction(false);
    ruleWhere = s === 4 ? "risk" : "lost";
    was = usedAt(full, size);
  } else if (s === 6) {
    turn = full;
    segments = afterCompaction(true);
    ruleWhere = "claude";
    added = RULE;
  } else {
    turn = full + 1;
    segments = rereadWindow(size);
    ruleWhere = "claude";
    added = size;
  }
  return { turn, segments, used: sum(segments), ruleWhere, added, was };
}

export function percent(used: number): number {
  return Math.round((used / LIMIT) * 100);
}

/** Whether the rule is still in the context after a compaction (null before it, at steps 0 to 3). */
export function ruleKept(step: number): boolean | null {
  if (step <= 4) return null;
  return step >= 6;
}
