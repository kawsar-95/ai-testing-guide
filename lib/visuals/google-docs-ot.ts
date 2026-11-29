/**
 * The data behind the Google Docs visual (components/visuals/GoogleDocsOtStage.tsx).
 *
 * From the page: the text is "EASY AS 123". John's delete removes the characters at positions
 * 9 to 11. Luiz types "IT" at the start, so his text moves 2 places to the right. Luiz's client
 * shifts John's change by 2 places: that is the transformation. A message across the Earth and
 * back takes about 200 ms.
 * Example numbers (not on the page): two users in the lock model, so the wait is 2 x 200 ms;
 * the server numbers the edits 1 and 2.
 */

export const BASE_TEXT = "EASY AS 123";
/** About 200 ms for a message to go across the Earth and back (the page). */
export const ROUND_TRIP_MS = 200;
/** Example: two people in the document (John and Luiz). */
export const USERS = 2;

export type Op = { kind: "insert"; pos: number; text: string } | { kind: "delete"; pos: number; len: number };

/** Positions count from 1, like the page ("positions 9 to 11"). */
export const LUIZ_OP: Op = { kind: "insert", pos: 1, text: "IT" };
export const JOHN_OP: Op = { kind: "delete", pos: 9, len: 3 };

export function applyOp(text: string, op: Op): string {
  const i = op.pos - 1;
  return op.kind === "insert" ? text.slice(0, i) + op.text + text.slice(i) : text.slice(0, i) + text.slice(i + op.len);
}

/** Shift `op` so it still means the same thing after `against` has been applied. */
export function transform(op: Op, against: Op): Op {
  if (against.kind === "insert") {
    // An insert at or before the position moves it right by the inserted length.
    return against.pos <= op.pos ? { ...op, pos: op.pos + against.text.length } : op;
  }
  if (op.kind === "insert") {
    const end = against.pos + against.len - 1;
    if (op.pos > end) return { ...op, pos: op.pos - against.len };
    if (op.pos > against.pos) return { ...op, pos: against.pos };
    return op;
  }
  return op;
}

export function rangeLabel(op: Op): string {
  return op.kind === "delete" ? `${op.pos}–${op.pos + op.len - 1}` : `${op.pos}`;
}

/** The op John's change becomes when the server transforms it against Luiz's edit (or not). */
export function johnOpApplied(transformOn: boolean): Op {
  return transformOn ? transform(JOHN_OP, LUIZ_OP) : JOHN_OP;
}

export const JOHN_LOCAL = applyOp(BASE_TEXT, JOHN_OP);
export const LUIZ_LOCAL = applyOp(BASE_TEXT, LUIZ_OP);

/** The two screens when both edits have been applied everywhere. */
export function finalTexts(transformOn: boolean): { john: string; luiz: string; server: string } {
  const luiz = applyOp(LUIZ_LOCAL, johnOpApplied(transformOn));
  const john = applyOp(JOHN_LOCAL, transformOn ? transform(LUIZ_OP, JOHN_OP) : LUIZ_OP);
  return { john, luiz, server: luiz };
}

export function copiesEqual(transformOn: boolean): boolean {
  const t = finalTexts(transformOn);
  return t.john === t.luiz && t.luiz === t.server;
}

/** How many places John's change moves: the length of Luiz's insert, or 0 with no transformation. */
export function shiftChars(transformOn: boolean): number {
  return johnOpApplied(transformOn).pos - JOHN_OP.pos;
}

/** What each screen shows at a step (0 to 7). Step 7 is the lock model: one writer, copies read-only. */
export function textsAt(step: number, transformOn: boolean): { john: string; luiz: string } {
  if (step <= 0) return { john: BASE_TEXT, luiz: BASE_TEXT };
  if (step === 7) return { john: JOHN_LOCAL, luiz: JOHN_LOCAL };
  if (step <= 4) return { john: JOHN_LOCAL, luiz: LUIZ_LOCAL };
  const f = finalTexts(transformOn);
  return { john: f.john, luiz: f.luiz };
}

/** Edits saved in the revision log at a step: Luiz's arrives first (step 2), John's is saved at step 5. */
export function logCount(step: number): number {
  if (step >= 7) return 0;
  if (step >= 5) return 2;
  return step >= 2 ? 1 : 0;
}

/** With a lock, each person waits for each of the others: users x round trip. */
export function lockWaitMs(users: number = USERS): number {
  return users * ROUND_TRIP_MS;
}
