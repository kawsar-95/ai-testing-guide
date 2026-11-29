/**
 * The data behind the normalization visual (components/visuals/NormalizationStage.tsx).
 *
 * The page's worked example: a student table with Class1, Class2, Class3 becomes one row per
 * student and class (1NF), then Students + Registration (2NF), then a Faculty table for the
 * advisor's room (3NF). Tables: 1, 1, 2, 3. A read that needs the advisor's room joins
 * Registration, Students and Faculty: tables - 1 joins.
 *
 * EXAMPLE NUMBERS (not on the page as a student case): the copies of one advisor's room are
 * 40 rows. The page's own order example also uses 40 rows and a script that fixes 39 and
 * fails on the last. The switch chooses a normalized design or a denormalized one (the room is
 * copied back into Registration, so a read needs no join but a write must change every copy).
 */

/** Example: how many Registration rows hold a copy of one advisor's room. */
export const COPIES = 40;

/** Tables of the design at each step (0 start, 1 1NF, 2 2NF, 3 3NF, then 4 to 6 stay at 3). */
export function tablesAt(step: number): number {
  const byStep = [1, 1, 2, 3, 3, 3, 3];
  return byStep[Math.max(0, Math.min(step, 6))] ?? 3;
}

/** Tables a read must touch. Denormalized, from step 4 on, the room sits in Registration. */
export function readTables(step: number, denormalized: boolean): number {
  return step >= 4 && denormalized ? 1 : tablesAt(step);
}

/** Joins per read = tables - 1. */
export function joins(step: number, denormalized: boolean): number {
  return readTables(step, denormalized) - 1;
}

/** Rows to write when one advisor's room changes. */
export function writesForMove(denormalized: boolean): number {
  return denormalized ? COPIES : 1;
}

/** Copies that keep the old room if the write fails on the last row. */
export function staleAfterFailure(denormalized: boolean): number {
  return denormalized ? 1 : 0;
}

/** Rows written when the update at step 6 fails on the last row. */
export function writtenBeforeFailure(denormalized: boolean): number {
  return denormalized ? COPIES - 1 : 1;
}
