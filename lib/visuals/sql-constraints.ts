/**
 * Rules of the "constraints refuse bad rows" visual.
 * The tables, the constraints and the delete rules come from the page (sql.mdx, "The four basic statements"
 * and "Keys and constraints"). The rows we insert and so the row counts are EXAMPLE numbers: the page
 * names the tables and one student (1, ada@example.com, Ada) but does not run this sequence.
 */

export type Gate = "notNull" | "unique" | "check" | "fk";
export const GATES: readonly Gate[] = ["notNull", "unique", "check", "fk"];

export type DeleteRule = "noAction" | "restrict" | "cascade";
export const DELETE_RULES: readonly DeleteRule[] = ["noAction", "restrict", "cascade"];
export const DEFAULT_RULE: DeleteRule = "noAction";

export type GateState = "idle" | "pass" | "fail" | "na";
export type Table = "students" | "enrollments";

/** SQL names of the gates, as written on the page. */
export const GATE_NAME: Record<Gate, string> = { notNull: "NOT NULL", unique: "UNIQUE", check: "CHECK", fk: "FOREIGN KEY" };
export const RULE_NAME: Record<DeleteRule, string> = { noAction: "NO ACTION", restrict: "RESTRICT", cascade: "CASCADE" };

export type StepEvent = {
  kind: "none" | "insert" | "delete";
  table: Table | null;
  /** The gates that apply to this statement (the others show "not used"). */
  gates: readonly Gate[];
  /** The gate that fails for an insert, if any. */
  failed: Gate | null;
  /** Short example row shown on the laptop. */
  row: string;
};

/** One statement per step (example rows). Steps 0..7. */
export const EVENTS: readonly StepEvent[] = [
  { kind: "none", table: null, gates: [], failed: null, row: "" },
  { kind: "insert", table: "students", gates: ["notNull", "unique"], failed: null, row: "ada@example.com" },
  { kind: "insert", table: "students", gates: ["notNull", "unique"], failed: "notNull", row: "name: null" },
  { kind: "insert", table: "students", gates: ["notNull", "unique"], failed: "unique", row: "ada@example.com" },
  { kind: "insert", table: "enrollments", gates: ["notNull", "check", "fk"], failed: "check", row: "score 150" },
  { kind: "insert", table: "enrollments", gates: ["notNull", "check", "fk"], failed: "fk", row: "student_id 99" },
  { kind: "insert", table: "enrollments", gates: ["notNull", "check", "fk"], failed: null, row: "student_id 1 · 90" },
  { kind: "delete", table: "students", gates: ["fk"], failed: null, row: "DELETE student 1" },
];
export const LAST_STEP = EVENTS.length - 1;

export function eventAt(step: number): StepEvent {
  return EVENTS[Math.max(0, Math.min(LAST_STEP, step))];
}

/** With NO ACTION or RESTRICT the delete of a referenced row is refused; CASCADE removes the rows that point to it. */
export function deleteBlocked(rule: DeleteRule): boolean {
  return rule !== "cascade";
}

/** Did the statement of this step go through? null when the step runs no statement. */
export function accepted(step: number, rule: DeleteRule): boolean | null {
  const e = eventAt(step);
  if (e.kind === "none") return null;
  if (e.kind === "delete") return !deleteBlocked(rule);
  return e.failed === null;
}

/** The state of each gate at this step. Exactly one gate fails when a statement is refused. */
export function gateStates(step: number, rule: DeleteRule): Record<Gate, GateState> {
  const e = eventAt(step);
  const out = { notNull: "na", unique: "na", check: "na", fk: "na" } as Record<Gate, GateState>;
  if (e.kind === "none") {
    for (const g of GATES) out[g] = "idle";
    return out;
  }
  for (const g of e.gates) out[g] = "pass";
  if (e.kind === "insert" && e.failed) out[e.failed] = "fail";
  if (e.kind === "delete" && deleteBlocked(rule)) out.fk = "fail";
  return out;
}

export function failedGate(step: number, rule: DeleteRule): Gate | null {
  const s = gateStates(step, rule);
  return GATES.find((g) => s[g] === "fail") ?? null;
}

/** Rows rejected by a gate up to and including this step. */
export function rejectedSoFar(step: number, rule: DeleteRule): number {
  let n = 0;
  for (let s = 0; s <= Math.min(step, LAST_STEP); s++) if (accepted(s, rule) === false) n++;
  return n;
}

/** Rows deleted by the delete rule at this step (the student row and the rows that point to it). */
export function deletedRows(step: number, rule: DeleteRule): number {
  if (step < LAST_STEP || deleteBlocked(rule)) return 0;
  return rowsIn(LAST_STEP - 1, rule).students + rowsIn(LAST_STEP - 1, rule).enrollments;
}

/** Rows stored in each table after this step. */
export function rowsIn(step: number, rule: DeleteRule): { students: number; enrollments: number } {
  let students = 0;
  let enrollments = 0;
  for (let s = 0; s <= Math.min(step, LAST_STEP); s++) {
    const e = eventAt(s);
    if (e.kind === "insert" && e.failed === null) {
      if (e.table === "students") students++;
      else enrollments++;
    }
    if (e.kind === "delete" && !deleteBlocked(rule)) {
      students = 0;
      enrollments = 0;
    }
  }
  return { students, enrollments };
}

export function asRule(live: unknown): DeleteRule {
  return DELETE_RULES.find((r) => r === live) ?? DEFAULT_RULE;
}
