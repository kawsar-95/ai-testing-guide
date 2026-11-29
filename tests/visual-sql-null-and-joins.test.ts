import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-sql-null-and-joins.ts";
import { sqlNullAndJoinsChips } from "../lib/visuals/sql-null-and-joins-chips.ts";
import { asMode, countColumn, countStar, defaultMode, droppedCustomers, joinRows, returnedRows, rowCounts } from "../lib/visuals/sql-null-and-joins.ts";

test("INNER JOIN returns 3 rows and drops Mina, LEFT JOIN returns 4 rows with a NULL row", () => {
  assert.equal(joinRows("inner").length, 3);
  assert.equal(joinRows("left").length, 4);
  assert.deepEqual(droppedCustomers("inner"), ["Mina"]);
  assert.deepEqual(droppedCustomers("left"), []);
  assert.deepEqual(joinRows("left")[3], { name: "Mina", orderId: null });
});

test("the aha: COUNT(*) is 4 and COUNT(orders.id) is 3 after a LEFT JOIN", () => {
  assert.equal(countStar("left"), 4);
  assert.equal(countColumn("left"), 3);
  assert.equal(countStar("inner"), 3);
  assert.equal(countColumn("inner"), 3);
  assert.deepEqual(rowCounts({ name: "Mina", orderId: null }), { star: 1, column: 0 });
});

test("IS NULL keeps only Mina, = NULL keeps nothing", () => {
  assert.deepEqual(returnedRows(3, "left").map((r) => r.name), ["Mina"]);
  assert.equal(returnedRows(3, "inner").length, 0);
  assert.equal(returnedRows(4, "left").length, 0);
  assert.equal(returnedRows(0, "left").length, 0);
});

test("the join follows the step until the reader picks one", () => {
  assert.equal(defaultMode(1), "inner");
  assert.equal(defaultMode(2), "left");
  assert.equal(asMode(undefined, 2), "left");
  assert.equal(asMode("inner", 2), "inner");
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "sql-null-and-joins");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla letters in bn", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "inner", "left"]) {
      const chips = sqlNullAndJoinsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the join switch", () => {
  assert.deepEqual(sqlNullAndJoinsChips(0, undefined).map((c) => c.value), ["3", "3"]);
  assert.deepEqual(sqlNullAndJoinsChips(2, undefined).map((c) => c.value), ["LEFT", "4"]);
  assert.deepEqual(sqlNullAndJoinsChips(2, "inner").map((c) => c.value), ["INNER", "3"]);
  assert.deepEqual(sqlNullAndJoinsChips(5, "left").map((c) => c.value), ["LEFT", "4", "4", "3"]);
  assert.deepEqual(sqlNullAndJoinsChips(5, "inner").map((c) => c.value), ["INNER", "3", "3", "3"]);
  assert.equal(sqlNullAndJoinsChips(3, undefined)[1]?.value, "1");
  assert.equal(sqlNullAndJoinsChips(4, "left")[1]?.value, "0");
});
