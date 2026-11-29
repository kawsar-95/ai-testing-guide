/**
 * The data behind the PreToolUse hook visual (components/visuals/ExtendHooksPretooluseStage.tsx).
 *
 * The page says: a rule in CLAUDE.md is only text that Claude reads. A PreToolUse hook on
 * "Edit|Write" gets the event as JSON on stdin. Exit code 2 blocks the tool call, and Claude
 * gets the stderr text as the reason. Exit 1 is a non-blocking error: the action continues.
 *
 * EXAMPLE NUMBERS: the page gives no counts. The four edit attempts below (two of them on
 * protected paths) are an example set, not measured values. The chips and the stage take
 * every number from these rules.
 */

/** Where the rule "never edit .env" lives. */
export type Mode = "md" | "exit2" | "exit1";

export const MODES: readonly Mode[] = ["md", "exit2", "exit1"];
export const DEFAULT_MODE: Mode = "exit2";

/** The matcher of the page's protect-files example. */
export const MATCHER = "Edit|Write";

export type Attempt = { tool: "Edit" | "Write" | "Bash"; path: string; protectedPath: boolean };

/** Example attempts in one turn. The page's script protects ".env", "/migrations/" and ".git/". */
export const ATTEMPTS: readonly Attempt[] = [
  { tool: "Edit", path: "src/app.ts", protectedPath: false },
  { tool: "Edit", path: ".env", protectedPath: true },
  { tool: "Write", path: "db/migrations/001.sql", protectedPath: true },
  { tool: "Edit", path: "src/login.ts", protectedPath: false },
];

/** The attempt the stage follows: the edit of .env. */
export const ENV_ATTEMPT: Attempt = ATTEMPTS[1] as Attempt;

/** Does the matcher "Edit|Write" select this tool? Matchers are case-sensitive. */
export function matches(tool: string): boolean {
  return MATCHER.split("|").includes(tool);
}

/** The hook's exit code for an attempt, or null when no hook exists (CLAUDE.md only). */
export function exitCode(mode: Mode, attempt: Attempt): number | null {
  if (mode === "md") return null;
  if (!matches(attempt.tool)) return null;
  if (!attempt.protectedPath) return 0;
  return mode === "exit2" ? 2 : 1;
}

/** Only exit 2 blocks. Exit 1 is a non-blocking error; text in CLAUDE.md blocks nothing. */
export function blocks(mode: Mode, attempt: Attempt): boolean {
  return exitCode(mode, attempt) === 2;
}

/** How many times the hook runs: once for each attempt the matcher selects. */
export function hookRuns(mode: Mode): number {
  return mode === "md" ? 0 : ATTEMPTS.filter((a) => matches(a.tool)).length;
}

export function blockedCount(mode: Mode): number {
  return ATTEMPTS.filter((a) => blocks(mode, a)).length;
}

/** Protected files that Claude changed anyway. */
export function protectedChanged(mode: Mode): number {
  return ATTEMPTS.filter((a) => a.protectedPath && !blocks(mode, a)).length;
}

export function protectedTotal(): number {
  return ATTEMPTS.filter((a) => a.protectedPath).length;
}

/** Stage facts for the followed attempt (.env) at a step (0 to 6). */
export function toolRuns(step: number, mode: Mode): boolean {
  return step >= 5 && !blocks(mode, ENV_ATTEMPT);
}

export function toolBlocked(step: number, mode: Mode): boolean {
  return step >= 5 && blocks(mode, ENV_ATTEMPT);
}

/** The hook exists and has answered at this step. */
export function hookAnswered(step: number, mode: Mode): boolean {
  return step >= 4 && mode !== "md";
}
