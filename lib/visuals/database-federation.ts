/**
 * The data behind the database federation visual (components/visuals/DatabaseFederationStage.tsx).
 *
 * The page teaches functional partitioning: one database for each area of the app. A query can
 * name the partition it needs. A join is harder: the app runs one query, takes a key, then runs
 * another query. The app keeps the links between the parts. If one instance fails, only its
 * partition is unavailable. The page's own example is a learning platform split into a `students`,
 * a `courses` and a `payments` database. The page gives no timings, so this file has none.
 *
 * Example numbers (the page does not state them): the stage uses 3 databases (the page's example),
 * a "payments" database that goes down in the last step, and a write that commits in one database
 * and not in the other. The chips and the stage take every number from these rules.
 */

export type AreaId = "students" | "courses" | "payments";
export const AREAS: readonly AreaId[] = ["students", "courses", "payments"];

/** The two pages of the page's example: "course page" needs courses only, "my invoices" needs two. */
export type PageId = "course" | "invoices";
export const PAGE_IDS: readonly PageId[] = ["course", "invoices"];
export const DEFAULT_PAGE: PageId = "invoices";

/** The database that fails in the last step (example). */
export const DOWN_AREA: AreaId = "payments";

/** The databases a page reads, in the order the app asks them. */
export function areasFor(page: PageId): readonly AreaId[] {
  return page === "course" ? ["courses"] : ["payments", "courses"];
}

/** From step 1 on, the data is split into one database for each area. */
export function isSplit(step: number): boolean {
  return step >= 1;
}

/** Queries the app runs for the page: one SQL join before the split, one query for each database after. */
export function queryCount(step: number, page: PageId): number {
  return isSplit(step) ? areasFor(page).length : 1;
}

/** Databases the page touches. */
export function databasesTouched(step: number, page: PageId): number {
  return isSplit(step) ? areasFor(page).length : 1;
}

/** Databases that exist at this step. */
export function databasesTotal(step: number): number {
  return isSplit(step) ? AREAS.length : 1;
}

/** Queries already sent at this step (the query of step 2 goes out first, the second one in step 4). */
export function queriesSent(step: number, page: PageId): number {
  if (step < 2) return 0;
  if (step < 4) return 1;
  return queryCount(step, page);
}

/** Step 6: an action writes to two databases. In the example one commit works and one does not. */
export const WRITE_TARGETS = 2;
export const WRITES_SAVED = 1;

/** Areas down at a step: none before the last step, then one. */
export function areasDown(step: number): number {
  return step >= 7 ? 1 : 0;
}

/** A page works while none of the databases it reads is down. */
export function pageWorks(page: PageId, down: AreaId | null): boolean {
  return down === null || !areasFor(page).includes(down);
}
