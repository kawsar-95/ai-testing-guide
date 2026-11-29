/**
 * The data behind the interview-intro visual (components/visuals/InterviewIntroStage.tsx).
 *
 * The page's five steps: clarify, estimate, high level, deep dive, trade-offs. The page's own
 * arithmetic: 10 million users x 10 requests a day = 100 million requests a day; a day has
 * 86,400 seconds, so about 1,200 requests a second on average. Other user counts on the slider
 * are example numbers (the page only gives 10 million). The 2x and 10x growth comes from the
 * page's Amazon tip (what do two times and ten times the growth do to the design).
 */

export const STEP_COUNT = 5;
export const REQS_PER_USER = 10;
export const SECONDS_PER_DAY = 86400;
/** The page's example: 10 million users. */
export const DEFAULT_USERS_M = 10;
export const MIN_USERS_M = 1;
export const MAX_USERS_M = 100;

/** The step (0-based, of the visual) where each of the five design steps is on the stage. */
export const DESIGN_STEPS = ["clarify", "estimate", "draw", "deep", "tradeoffs"] as const;
export type DesignStep = (typeof DESIGN_STEPS)[number];

/** The visual step that is the "skip clarifying" case. */
export const BREAK_STEP = 5;

export function clampUsers(usersM: number): number {
  if (!Number.isFinite(usersM)) return DEFAULT_USERS_M;
  return Math.max(MIN_USERS_M, Math.min(MAX_USERS_M, Math.round(usersM)));
}

/** Requests a day, for a user count in millions. */
export function perDay(usersM: number): number {
  return clampUsers(usersM) * 1_000_000 * REQS_PER_USER;
}

/** Exact average requests a second. */
export function exactRps(usersM: number): number {
  return perDay(usersM) / SECONDS_PER_DAY;
}

/** Round to two significant figures: "say your numbers out loud and round them". 1157 -> 1200. */
export function roundNice(n: number): number {
  if (n < 100) return Math.round(n);
  const digits = Math.floor(Math.log10(n)) + 1;
  const unit = Math.pow(10, digits - 2);
  return Math.round(n / unit) * unit;
}

/** The rounded average requests a second you would say out loud. */
export function avgRps(usersM: number): number {
  return roundNice(exactRps(usersM));
}

/** Rounded average requests a second after growth of 2x or 10x. */
export function grownRps(usersM: number, factor: 2 | 10): number {
  return roundNice(exactRps(usersM) * factor);
}

/** 1200 -> "1,200"; 100000000 -> "100,000,000". Manual, so Node and browser agree. */
export function fmt(n: number): string {
  const s = String(Math.round(n));
  let out = "";
  for (let i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 === 0) out += ",";
    out += s[i];
  }
  return out;
}

/** A short form for big counts: 100000000 -> "100M". */
export function million(n: number): string {
  return `${Math.round(n / 1_000_000)}M`;
}

/** Design steps done at a visual step (0 to 6). The "break it" step skips clarifying. */
export function stepsDone(step: number): number {
  const byStep = [1, 2, 3, 4, 5, 4, 5];
  return byStep[Math.max(0, Math.min(step, 6))] ?? 5;
}

/** Whether a design step (0-4) counts as done at a visual step. */
export function isDone(design: number, step: number): boolean {
  const s = Math.max(0, Math.min(step, 6));
  if (s === BREAK_STEP) return design !== 0 && design <= 4;
  return design < stepsDone(s);
}

/** Which design step is the one in progress at a visual step (0-4), or -1 when none is. */
export function currentDesign(step: number): number {
  if (step >= 0 && step <= 4) return step;
  return -1;
}
