/**
 * The data behind the agent memory visual (components/visuals/AiAgentsMemoryStage.tsx).
 *
 * The page's invented example: on Monday a user says "reports as CSV" and the agent writes it under
 * /memories. On Tuesday a new session starts with an empty window; the agent views its memory folder
 * first and sends a CSV. On Friday a long session is compacted, and a rule given only in the first
 * message ("never touch the payments folder") is gone from the summary. A rule in CLAUDE.md is read
 * again from disk, so it survives.
 *
 * Example numbers (NOT on the page): the window fill percentages and the count of memory files.
 */

export type RuleHome = "prompt" | "claude-md";

export type Day = "monday" | "tuesday" | "friday";

/** The day shown at each of the 8 steps. */
export const DAY_BY_STEP: readonly Day[] = ["monday", "monday", "tuesday", "tuesday", "tuesday", "friday", "friday", "friday"];

/** The session number: Monday 1, Tuesday 2, Friday 3 (each one starts a new window). */
export function sessionAt(step: number): number {
  const day = DAY_BY_STEP[Math.max(0, Math.min(step, DAY_BY_STEP.length - 1))];
  return day === "monday" ? 1 : day === "tuesday" ? 2 : 3;
}

/** Example: files in /memories. The note is written at step 1 (prefs.md). */
export function memoryFiles(step: number): number {
  return step >= 1 ? 1 : 0;
}

/** Example: how full the window is, in percent. Compaction (step 6) keeps a summary only. */
const FILL: readonly number[] = [8, 12, 4, 10, 12, 92, 24, 24];
/** Example: the extra percent when CLAUDE.md is read again after compaction. */
const RELOAD = 3;

export function windowFill(step: number, home: RuleHome): number {
  const s = Math.max(0, Math.min(step, FILL.length - 1));
  return (FILL[s] ?? 0) + (s === 7 && ruleSurvives(home) ? RELOAD : 0);
}

/** The rule survives compaction only when it lives in CLAUDE.md (read again from disk). */
export function ruleSurvives(home: RuleHome): boolean {
  return home === "claude-md";
}

/** Is the payments rule in the window at this step? Given at step 5, gone after compaction (6), back only from disk. */
export function ruleInWindow(step: number, home: RuleHome): boolean {
  if (step < 5) return false;
  if (step === 5) return true;
  if (step === 6) return false;
  return ruleSurvives(home);
}

/** The memory file is read back into the window from step 3. */
export function prefInWindow(step: number): boolean {
  return (step >= 0 && step <= 1) || step === 3 || step === 4;
}

/** CLAUDE.md is loaded into the window at the start of a session (step 2) and again after compaction (step 7, if it holds the rule). */
export function claudeMdLoaded(step: number, home: RuleHome): boolean {
  return step === 2 || (step === 7 && ruleSurvives(home));
}

export function isNewEmptyWindow(step: number): boolean {
  return step === 2;
}
