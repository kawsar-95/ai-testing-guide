/**
 * The data behind the exploratory-session visual (components/visuals/FundamentalsExperienceBasedStage.tsx).
 *
 * The page says: exploratory testing is done in a session with a fixed length (a time box) and a
 * test charter; the tester learns, designs and runs tests at the same time, may note the steps and
 * discoveries on a test session sheet, and discusses the results in a debriefing. The page's own
 * example charter uses a 60 minute time box.
 *
 * EXAMPLE NUMBERS (not on the page): one learn-design-run cycle takes 10 minutes, and each finished
 * cycle leaves one note. The slider range of 30 to 120 minutes is also an example. The chips and the
 * stage take every number from these rules.
 */

export const BOX_MIN = 30;
export const BOX_MAX = 120;
export const BOX_STEP = 10;
/** The page's example charter sets a time box of 60 minutes. */
export const BOX_DEFAULT = 60;
/** Example: minutes for one cycle of learn, design, run. */
export const CYCLE_MIN = 10;
/** The last step index of the visual. */
export const LAST_STEP = 6;

/** Turn any value of the slider into a valid time box. */
export function clampBox(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? value : BOX_DEFAULT;
  const stepped = Math.round(n / BOX_STEP) * BOX_STEP;
  return Math.max(BOX_MIN, Math.min(BOX_MAX, stepped));
}

/** How many cycles fit in the time box. */
export function cyclesTotal(box: number): number {
  return Math.floor(clampBox(box) / CYCLE_MIN);
}

/** Cycles finished at a step (0 to 6) of the visual: none, then 1, 2, about half, all. */
export function cyclesDone(step: number, box: number): number {
  const total = cyclesTotal(box);
  const s = Math.max(0, Math.min(step, LAST_STEP));
  if (s <= 1) return 0;
  if (s === 2) return Math.min(1, total);
  if (s === 3) return Math.min(2, total);
  if (s === 4) return Math.max(Math.min(2, total), Math.ceil(total / 2));
  return total;
}

export function minutesUsed(step: number, box: number): number {
  return cyclesDone(step, box) * CYCLE_MIN;
}

export function minutesLeft(step: number, box: number): number {
  return clampBox(box) - minutesUsed(step, box);
}

/** Notes on the session sheet: one for each finished cycle, from the step where notes start. */
export function notesTaken(step: number, box: number): number {
  return step >= 3 ? cyclesDone(step, box) : 0;
}
