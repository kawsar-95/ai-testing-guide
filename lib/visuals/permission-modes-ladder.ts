/**
 * Rules of the permission-modes visual: six modes, one example set of calls, one deny rule.
 * The page says what runs without a prompt in each mode. The four calls and their names are
 * example data (not from the page); the counts are computed from the table below.
 */

export type Mode = "default" | "acceptEdits" | "plan" | "auto" | "dontAsk" | "bypassPermissions";
export type Outcome = "run" | "ask" | "deny";
export type CallKind = "read" | "edit" | "shell";

export const MODES: readonly Mode[] = ["default", "acceptEdits", "plan", "auto", "dontAsk", "bypassPermissions"];

/** The mode shown at each step: steps 0-5 walk the six modes, steps 6 and 7 stay in bypass. */
export function modeForStep(step: number): Mode {
  return MODES[Math.max(0, Math.min(step, MODES.length - 1))] as Mode;
}

/** Example calls (example names, example count of 4). `secret` marks the read of ./.env. */
export type Call = { id: "notes" | "edit" | "test" | "env"; kind: CallKind; secret: boolean };
export const CALLS: readonly Call[] = [
  { id: "notes", kind: "read", secret: false },
  { id: "edit", kind: "edit", secret: false },
  { id: "test", kind: "shell", secret: false },
  { id: "env", kind: "read", secret: true },
];
export const CALL_COUNT = CALLS.length;

/** What a mode does with a call kind when no rule matches (the mode default). */
const MODE_DEFAULT: Record<Mode, Record<CallKind, Outcome>> = {
  // Reads only run; edits and shell commands ask.
  default: { read: "run", edit: "ask", shell: "ask" },
  // Reads and file edits run; a shell command outside the read-only set still asks.
  acceptEdits: { read: "run", edit: "run", shell: "ask" },
  // Plan researches and proposes: reads run, source edits are blocked, other shell commands ask.
  plan: { read: "run", edit: "deny", shell: "ask" },
  // Everything runs, with background safety checks by the classifier.
  auto: { read: "run", edit: "run", shell: "run" },
  // Reads run; anything that would prompt is denied (no allowlist in this example).
  dontAsk: { read: "run", edit: "deny", shell: "deny" },
  // Everything runs.
  bypassPermissions: { read: "run", edit: "run", shell: "run" },
};

/** Order of the checks: deny rules, ask rules, allow rules, then the mode default. */
export const CHECK_ORDER = ["deny", "ask", "allow", "mode"] as const;

export const DENY_RULE = "Read(./.env)";

/** The outcome of one call. A matching deny rule decides first, in every mode. */
export function decide(mode: Mode, call: Call, denyRule: boolean): Outcome {
  if (denyRule && call.secret) return "deny";
  return MODE_DEFAULT[mode][call.kind];
}

/** Steps 6 and 7 always have the deny rule; before that it follows the switch (`live`). */
export function denyActive(step: number, live: unknown): boolean {
  return step >= 6 || live === true;
}

export function outcomes(mode: Mode, denyRule: boolean): readonly Outcome[] {
  return CALLS.map((c) => decide(mode, c, denyRule));
}

export function counts(mode: Mode, denyRule: boolean): Record<Outcome, number> {
  const out: Record<Outcome, number> = { run: 0, ask: 0, deny: 0 };
  for (const o of outcomes(mode, denyRule)) out[o] += 1;
  return out;
}

/** The status bar text of each mode, as the page lists it. */
export const STATUS_BAR: Record<Mode, string> = {
  default: "⏸ manual mode on",
  acceptEdits: "⏵⏵ accept edits on",
  plan: "⏸ plan mode on",
  auto: "⏵⏵ auto mode on",
  dontAsk: "⏵⏵ don't ask on",
  bypassPermissions: "⏵⏵ bypass permissions on",
};
