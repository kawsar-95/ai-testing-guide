import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-sql-constraints.ts";
import { sqlConstraintsChips } from "../lib/visuals/sql-constraints-chips.ts";
import { DELETE_RULES, LAST_STEP, accepted, deletedRows, failedGate, gateStates, rejectedSoFar, rowsIn } from "../lib/visuals/sql-constraints.ts";

test("each bad insert fails exactly the gate it should", () => {
  assert.equal(failedGate(2, "noAction"), "notNull");
  assert.equal(failedGate(3, "noAction"), "unique");
  assert.equal(failedGate(4, "noAction"), "check");
  assert.equal(failedGate(5, "noAction"), "fk");
  assert.equal(failedGate(1, "noAction"), null);
  assert.equal(failedGate(6, "noAction"), null);
});

test("valid rows are accepted and bad rows are not", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((s) => accepted(s, "noAction")), [true, false, false, false, false, true]);
  assert.equal(accepted(0, "noAction"), null);
  assert.equal(rejectedSoFar(6, "noAction"), 4);
});

test("gates that do not apply are marked not used", () => {
  assert.equal(gateStates(1, "noAction").check, "na");
  assert.equal(gateStates(4, "noAction").unique, "na");
  assert.equal(gateStates(0, "noAction").fk, "idle");
});

test("the aha: CASCADE deletes the child rows too, the other rules block", () => {
  assert.deepEqual(rowsIn(6, "cascade"), { students: 1, enrollments: 1 });
  assert.deepEqual(rowsIn(LAST_STEP, "cascade"), { students: 0, enrollments: 0 });
  assert.equal(deletedRows(LAST_STEP, "cascade"), 2);
  for (const r of ["noAction", "restrict"] as const) {
    assert.deepEqual(rowsIn(LAST_STEP, r), { students: 1, enrollments: 1 });
    assert.equal(deletedRows(LAST_STEP, r), 0);
    assert.equal(failedGate(LAST_STEP, r), "fk");
  }
  assert.equal(deletedRows(3, "cascade"), 0);
});

test("the chips follow the step and every delete rule", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...DELETE_RULES]) {
      const chips = sqlConstraintsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(sqlConstraintsChips(0, undefined)[0]?.value, "0 / 0");
  assert.equal(sqlConstraintsChips(6, "restrict")[0]?.value, "1 / 1");
});

test("the delete chips differ by rule on the last step", () => {
  const last = (r: string) => sqlConstraintsChips(LAST_STEP, r);
  assert.equal(last("cascade")[0]?.value, "0 / 0");
  assert.equal(last("cascade")[3]?.value, "2");
  assert.equal(last("restrict")[3]?.value, "0");
  assert.equal(last("restrict")[2]?.value, "FOREIGN KEY");
  assert.equal(last("cascade")[2]?.value, "–");
  assert.equal(sqlConstraintsChips(LAST_STEP, undefined)[3]?.value, "0");
});

test("the def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "sql-constraints");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, LAST_STEP + 1);
});

test("captions are 40 words or fewer and changed notes are short", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.match(s.title.bn, bangla);
    assert.match(s.body.bn, bangla);
    for (const c of s.changed ?? []) assert.match(c.text.bn, bangla);
  }
  for (const l of DEF.learn ?? []) assert.match(l.text.bn, bangla);
  assert.match(DEF.recap.bn, bangla);
});
