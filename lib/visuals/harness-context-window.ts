/**
 * The data behind the context window visual (components/visuals/HarnessContextWindowStage.tsx).
 *
 * The page states: the window holds up to 1M tokens (depends on the model); everything in the
 * request counts (system instructions, CLAUDE.md, the chat, the tool results); near the limit
 * Claude Code compacts the conversation into a summary; detailed instructions from early in the
 * chat can be lost; a rule in CLAUDE.md stays.
 *
 * EXAMPLE NUMBERS (not on the page): the token count of each part, the 90% trigger, the summary
 * being 10% of the old messages, and the sample rule "use tabs". The stage and the chips take
 * every number from here.
 */

/** From the page: up to 1M tokens, depending on the model. */
export const WINDOW_TOKENS = 1_000_000;
/** Example: compaction starts near the limit; we use 90% of the window. */
export const THRESHOLD_PCT = 90;
/** Example: the summary is about 10% of the size of the old messages. */
export const SUMMARY_RATIO = 0.1;
/** Example rule that the user gave early in the chat. */
export const EXAMPLE_RULE = "use tabs";
/** The step (0-based) where compaction has happened. */
export const COMPACT_STEP = 4;

export type Parts = {
  system: number;
  claudeMd: number;
  summary: number;
  chat: number;
  tools: number;
};

/** Example sizes of the parts that stay the same all the time. */
const SYSTEM = 15_000;
const CLAUDE_MD = 5_000;
/** Example sizes right before compaction (step 3). */
const OLD_CHAT = 400_000;
const OLD_TOOLS = 480_000;
export const OLD_TOTAL = OLD_CHAT + OLD_TOOLS;
export const SUMMARY_TOKENS = Math.round(OLD_TOTAL * SUMMARY_RATIO);

/** Example growth of the chat and of the tool results at each step of the visual. */
const CHAT_BY_STEP = [5_000, 60_000, 150_000, OLD_CHAT];
const TOOLS_BY_STEP = [0, 0, 300_000, OLD_TOOLS];

export function compacted(step: number): boolean {
  return step >= COMPACT_STEP;
}

/** The parts of the window at a step. After compaction the old chat and tool results are gone. */
export function partsAt(step: number): Parts {
  const s = Math.max(0, step);
  if (compacted(s)) return { system: SYSTEM, claudeMd: CLAUDE_MD, summary: SUMMARY_TOKENS, chat: 0, tools: 0 };
  const i = Math.min(s, CHAT_BY_STEP.length - 1);
  return { system: SYSTEM, claudeMd: CLAUDE_MD, summary: 0, chat: CHAT_BY_STEP[i] ?? 0, tools: TOOLS_BY_STEP[i] ?? 0 };
}

/** Tokens in the request: the sum of the parts. */
export function totalAt(step: number): number {
  const p = partsAt(step);
  return p.system + p.claudeMd + p.summary + p.chat + p.tools;
}

/** Window used, in percent of the window size (whole number). */
export function usedPct(step: number): number {
  return Math.round((totalAt(step) / WINDOW_TOKENS) * 100);
}

/** True while the window is at or over the trigger and not yet compacted. */
export function nearLimit(step: number): boolean {
  return !compacted(step) && usedPct(step) >= THRESHOLD_PCT;
}

/** Tokens freed by compaction: the old chat and tool results minus the summary. */
export function freedAt(step: number): number {
  return compacted(step) ? OLD_TOTAL - SUMMARY_TOKENS : 0;
}

/**
 * Does the agent still have the early rule? Before compaction yes. After it, a rule in CLAUDE.md
 * is sent again with every request, but a rule only in the chat is replaced by the summary
 * (the page says such detail "can be lost"; the visual shows the lost case).
 */
export function ruleKept(step: number, inClaudeMd: boolean): boolean {
  return !compacted(step) || inClaudeMd;
}

/** Short token text: 5k, 880k, 1M. */
export function fmtTokens(n: number): string {
  if (n >= 1_000_000) return `${n / 1_000_000}M`;
  return `${Math.round(n / 1000)}k`;
}
