/**
 * The data behind the AI security visual (components/visuals/AiSecurityStage.tsx).
 *
 * The page's example: an email assistant reads a user's inbox. Its mail plugin can also send mail.
 * An attacker sends an email with hidden instructions (indirect prompt injection) and the model
 * forwards private mail to the attacker. OWASP names 3 causes (too much functionality, too many
 * permissions, too much autonomy) and says any one of the 3 fixes breaks the attack.
 * The leak needs all 3 gates open, so one closed gate stops it.
 *
 * The page gives no counts. "1 mail leaked" is an example number (one private mail forwarded).
 */

export type Gate = "functionality" | "permissions" | "autonomy";

/** The gates in the order the forwarded mail meets them. */
export const GATES: readonly Gate[] = ["functionality", "permissions", "autonomy"];

/** A fix is on when its gate is closed. */
export type Fixes = Readonly<Record<Gate, boolean>>;

export const NO_FIXES: Fixes = { functionality: false, permissions: false, autonomy: false };
/** The stage starts with one fix on, to show that one is enough. */
export const DEFAULT_FIXES: Fixes = { functionality: true, permissions: false, autonomy: false };

/** First step (0-based) where the reader's fixes count. Before it, all 3 gates are open. */
export const FIX_STEP = 5;
/** Example number: private mails forwarded when the attack works. */
export const LEAKED_MAILS = 1;

/** Read a value from the stage's switches; anything else gives the default. */
export function parseFixes(live: unknown): Fixes {
  if (typeof live === "object" && live !== null) {
    const o = live as Record<string, unknown>;
    return { functionality: o.functionality === true, permissions: o.permissions === true, autonomy: o.autonomy === true };
  }
  return DEFAULT_FIXES;
}

/** The fixes that count at a step. */
export function fixesAt(step: number, fixes: Fixes): Fixes {
  return step >= FIX_STEP ? fixes : NO_FIXES;
}

/** How many gates the stage has drawn at a step (0 to 3). */
export function gatesShown(step: number): number {
  return Math.max(0, Math.min(step - 1, 3));
}

export function fixCount(fixes: Fixes): number {
  return GATES.filter((g) => fixes[g]).length;
}

/** Open gates among the drawn ones. */
export function openGates(step: number, fixes: Fixes): number {
  const f = fixesAt(step, fixes);
  return GATES.slice(0, gatesShown(step)).filter((g) => !f[g]).length;
}

/** The index of the first closed gate on the way out, or -1. */
export function firstClosed(step: number, fixes: Fixes): number {
  const f = fixesAt(step, fixes);
  return GATES.findIndex((g) => f[g]);
}

/** The attack works only when all 3 gates are open. */
export function attackWorks(fixes: Fixes): boolean {
  return fixCount(fixes) === 0;
}

/** Mails that reach the attacker at a step. */
export function mailLeaked(step: number, fixes: Fixes): number {
  return step >= 4 && attackWorks(fixesAt(step, fixes)) ? LEAKED_MAILS : 0;
}
