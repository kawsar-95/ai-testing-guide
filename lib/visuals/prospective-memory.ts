/**
 * The data behind the prospective-memory visual (components/visuals/ProspectiveMemoryStage.tsx).
 *
 * Page rules (Claude Code scheduled tasks): a task fires only while Claude Code runs and is idle;
 * a due time that passes while Claude is busy fires ONE time when Claude is idle; if the terminal
 * is closed the task does not fire; a recurring task expires after 30 days (7 before v2.1.330).
 * EXAMPLE NUMBERS (not on the page): the 14:00 ask, the 15:30 close and the default 20 busy minutes.
 * The page example: ask at 2 pm for a 4 pm reminder, close the terminal at 3:30 pm.
 */

export type Live = { busy: number; closed: boolean };

export const ASK_MIN = 14 * 60;
export const DUE_MIN = 16 * 60;
export const CLOSE_MIN = 15 * 60 + 30;
export const MAX_BUSY = 60;
export const DEFAULT_BUSY = 20;
export const RECURRING_DAYS = 30;
export const RECURRING_DAYS_OLD = 7;
/** Steps (0-based): 0 ask, 1 store, 2 busy, 3 fire, 4 close, 5 never fires, 6 event cue. */
export const LAST_STEP = 6;

export const DEFAULT_LIVE: Live = { busy: DEFAULT_BUSY, closed: false };

/** Reads the value the stage sends with onLive; anything else gives the default. */
export function parseLive(live: unknown): Live {
  if (typeof live === "object" && live !== null) {
    const v = live as { busy?: unknown; closed?: unknown };
    const busy = typeof v.busy === "number" && Number.isFinite(v.busy) ? Math.max(0, Math.min(MAX_BUSY, Math.round(v.busy))) : DEFAULT_BUSY;
    return { busy, closed: v.closed === true };
  }
  return DEFAULT_LIVE;
}

export function clock(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** The terminal is closed at steps 4 and 5, and from step 3 on when the switch says closed. */
export function terminalClosed(step: number, live: Live): boolean {
  return step === 4 || step === 5 || (live.closed && step >= 3);
}

/** Claude is busy at the due time (step 2) when it has busy minutes. */
export function claudeBusy(step: number, live: Live): boolean {
  return step === 2 && live.busy > 0 && !terminalClosed(step, live);
}

/** Fires so far: one per task, never one per missed interval. */
export function firesSoFar(step: number, live: Live): number {
  if (step < 3 || terminalClosed(step, live)) return 0;
  return 1;
}

/** Delay = max(0, idle time - due time), in minutes. Null when the task never fires. */
export function delayMin(step: number, live: Live): number | null {
  if (step < 2 || terminalClosed(step, live)) return null;
  return Math.max(0, live.busy);
}

export function fireClock(live: Live): string {
  return clock(DUE_MIN + live.busy);
}

/** The time shown on the clock pill at a step. Null at the event step (no clock). */
export function clockAt(step: number, live: Live): string | null {
  if (step <= 1) return clock(ASK_MIN);
  if (step === 2) return clock(DUE_MIN);
  if (step === 3) return terminalClosed(step, live) ? clock(DUE_MIN) : fireClock(live);
  if (step === 4) return clock(CLOSE_MIN);
  if (step === 5) return clock(DUE_MIN);
  return null;
}

/** Days left of a recurring task: 30 minus its age (page rule). */
export function daysLeft(ageDays: number, old = false): number {
  return Math.max(0, (old ? RECURRING_DAYS_OLD : RECURRING_DAYS) - ageDays);
}
