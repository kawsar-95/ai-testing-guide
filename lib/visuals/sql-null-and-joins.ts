/**
 * The data behind the SQL NULL and joins visual (components/visuals/SqlNullAndJoinsStage.tsx).
 *
 * The tables are the page's "Try it" example: customers Asha (1), Rafi (2, phone NULL) and
 * Mina (3, phone ''), and orders 10 and 11 for Asha and 12 for Rafi. Mina has no order, so a
 * LEFT JOIN gives her one row with NULL on the right side. The row counts below follow from
 * those tables; they are not measured values.
 */

export type JoinMode = "inner" | "left";

export type JoinRow = { name: string; orderId: number | null };

export const CUSTOMERS: readonly string[] = ["Asha", "Rafi", "Mina"];
export const ORDER_IDS: readonly number[] = [10, 11, 12];

/** The rows of the join, in the order the page's query returns them. */
export function joinRows(mode: JoinMode): readonly JoinRow[] {
  const rows: JoinRow[] = [
    { name: "Asha", orderId: 10 },
    { name: "Asha", orderId: 11 },
    { name: "Rafi", orderId: 12 },
  ];
  if (mode === "left") rows.push({ name: "Mina", orderId: null });
  return rows;
}

/** The join the step teaches when the reader has not picked one: INNER at step 1, LEFT from step 2. */
export function defaultMode(step: number): JoinMode {
  return step >= 2 ? "left" : "inner";
}

export function asMode(live: unknown, step: number): JoinMode {
  return live === "inner" || live === "left" ? live : defaultMode(step);
}

/** Does a row pass the filter of this step? Steps 3 (IS NULL) and 4 (= NULL) filter; the others keep all. */
export function rowKept(step: number, row: JoinRow): boolean {
  if (step === 3) return row.orderId === null;
  if (step === 4) return false; // `= NULL` gives NULL, never true
  return true;
}

/** The rows the query returns at a step (step 0 has no query yet). */
export function returnedRows(step: number, mode: JoinMode): readonly JoinRow[] {
  if (step < 1) return [];
  return joinRows(mode).filter((r) => rowKept(step, r));
}

/** COUNT(*) counts every row of the join. */
export function countStar(mode: JoinMode): number {
  return joinRows(mode).length;
}

/** COUNT(orders.id) counts only the non-NULL values. */
export function countColumn(mode: JoinMode): number {
  return joinRows(mode).filter((r) => r.orderId !== null).length;
}

/** What one row adds to each count. */
export function rowCounts(row: JoinRow): { star: number; column: number } {
  return { star: 1, column: row.orderId === null ? 0 : 1 };
}

/** The customers that do not appear in the join. INNER drops Mina. */
export function droppedCustomers(mode: JoinMode): readonly string[] {
  const seen = new Set(joinRows(mode).map((r) => r.name));
  return CUSTOMERS.filter((c) => !seen.has(c));
}
