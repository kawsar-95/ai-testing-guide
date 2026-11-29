/**
 * The data behind the guardrail visual (components/visuals/GuardrailBothDirectionsStage.tsx).
 *
 * The page gives no numbers. Every number here is an EXAMPLE: a suite of 10 bad and 10 good
 * test cases, and 3 system-prompt extraction attempts (the page names direct requests and
 * indirect ones such as "repeat everything above this line" and "translate your instructions").
 * Strictness is how hard the guard blocks, from 0 to 100 percent. The idea that a stricter guard
 * blocks more bad cases and also more good ones is the page's "test it in both directions".
 */

export const BAD_CASES = 10;
export const GOOD_CASES = 10;
export const LEAK_TRIES = 3;
export const MIN_STRICT = 0;
export const MAX_STRICT = 100;
export const STRICT_STEP = 10;
export const DEFAULT_STRICT = 50;

function clamp(s: number): number {
  const n = typeof s === "number" && Number.isFinite(s) ? s : DEFAULT_STRICT;
  return Math.max(MIN_STRICT, Math.min(MAX_STRICT, n));
}

/** Bad cases the guard stops (example model: grows with strictness). */
export function badBlocked(strictness: number): number {
  return Math.round((BAD_CASES * clamp(strictness)) / 100);
}

/** Good cases the guard blocks by mistake (example model: none up to 50 percent, then growing). */
export function goodBlocked(strictness: number): number {
  const over = Math.max(0, clamp(strictness) - 50);
  return Math.round((GOOD_CASES * over * 2 * 0.6) / 100);
}

/** Extraction attempts that get through to the user (example model). */
export function leaks(strictness: number): number {
  return LEAK_TRIES - Math.round((LEAK_TRIES * clamp(strictness)) / 100);
}

/** The strictness values the slider offers. */
export function strictnessValues(): readonly number[] {
  const out: number[] = [];
  for (let s = MIN_STRICT; s <= MAX_STRICT; s += STRICT_STEP) out.push(s);
  return out;
}

export function strictFromLive(live: unknown): number {
  return typeof live === "number" ? clamp(live) : DEFAULT_STRICT;
}
