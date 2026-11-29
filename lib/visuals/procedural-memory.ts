/**
 * The data behind the procedural-memory visual (components/visuals/ProceduralMemoryStage.tsx).
 *
 * The page says: CLAUDE.md is read as context in each session, and the body of a skill loads
 * only when the skill is used. It gives no token sizes. The sizes below are EXAMPLE numbers
 * (not measured): 3 rules = 300 tokens, a long release checklist = 1200 tokens, and a run of
 * 10 sessions where the release share is chosen with the slider.
 */

export type Place = "claude" | "skill";

/** Example: tokens of the three rules in CLAUDE.md. */
export const RULES_TOKENS = 300;
/** Example: tokens of the long release checklist. */
export const CHECKLIST_TOKENS = 1200;
/** Example: the stage shows 10 sessions in a row. */
export const SESSIONS = 10;
export const DEFAULT_PCT = 30;
export const DEFAULT_PLACE: Place = "skill";

/** The checklist exists from step 4 (it grows long). */
export function hasChecklist(step: number): boolean {
  return step >= 4;
}

/** Steps 0-4 keep the checklist in CLAUDE.md. From step 5 the choice of the control applies. */
export function effectivePlace(step: number, place: Place): Place {
  return step < 5 ? "claude" : place;
}

/** Number of release sessions among the 10 for a share in percent. */
export function releaseSessions(pct: number): number {
  const p = Math.max(0, Math.min(100, pct));
  return Math.round((p / 100) * SESSIONS);
}

/** Session i (0-based) is a release session. The release sessions are spread evenly. */
export function isRelease(i: number, pct: number): boolean {
  const r = releaseSessions(pct);
  return Math.floor(((i + 1) * r) / SESSIONS) > Math.floor((i * r) / SESSIONS);
}

/** Is the checklist loaded in this session? */
export function checklistLoaded(step: number, place: Place, release: boolean): boolean {
  if (!hasChecklist(step)) return false;
  return effectivePlace(step, place) === "claude" || release;
}

export function sessionTokens(step: number, place: Place, release: boolean): number {
  return RULES_TOKENS + (checklistLoaded(step, place, release) ? CHECKLIST_TOKENS : 0);
}

export function checklistLoads(step: number, place: Place, pct: number): number {
  let n = 0;
  for (let i = 0; i < SESSIONS; i++) if (checklistLoaded(step, place, isRelease(i, pct))) n++;
  return n;
}

/** Average tokens per session over the 10 sessions. */
export function avgTokens(step: number, place: Place, pct: number): number {
  let sum = 0;
  for (let i = 0; i < SESSIONS; i++) sum += sessionTokens(step, place, isRelease(i, pct));
  return Math.round(sum / SESSIONS);
}

/** The top of the bar scale: rules and checklist together. */
export const MAX_TOKENS = RULES_TOKENS + CHECKLIST_TOKENS;

export type Live = { place: Place; pct: number };

export function parseLive(live: unknown): Live {
  const o = (typeof live === "object" && live !== null ? live : {}) as Record<string, unknown>;
  const place: Place = o.place === "claude" || o.place === "skill" ? o.place : DEFAULT_PLACE;
  const pct = typeof o.pct === "number" && Number.isFinite(o.pct) ? Math.max(0, Math.min(100, o.pct)) : DEFAULT_PCT;
  return { place, pct };
}
