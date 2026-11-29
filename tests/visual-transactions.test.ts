import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-transactions.ts";
import { transactionsChips } from "../lib/visuals/transactions-chips.ts";
import { END_STEP, INITIAL, changedForOthers, hiddenCount, mineAt, othersAt, savepoints, statement, total } from "../lib/visuals/transactions.ts";

test("the aha: others read the old balances until COMMIT", () => {
  for (let s = 0; s < END_STEP; s++) assert.deepEqual(othersAt(s, "commit"), INITIAL);
  assert.deepEqual(othersAt(END_STEP, "commit"), [400, 200, 200]);
});

test("ROLLBACK leaves every balance as it was", () => {
  assert.deepEqual(othersAt(END_STEP, "rollback"), INITIAL);
  assert.deepEqual(mineAt(END_STEP, "rollback"), INITIAL);
  assert.deepEqual(changedForOthers(END_STEP, "rollback"), []);
});

test("ROLLBACK TO undoes only the credit: the debit stays", () => {
  assert.deepEqual(mineAt(1, "commit"), [400, 200, 100]);
  assert.deepEqual(mineAt(3, "commit"), [400, 300, 100]);
  assert.deepEqual(mineAt(4, "commit"), [400, 200, 100]);
  assert.deepEqual(mineAt(5, "commit"), [400, 200, 200]);
});

test("the total is 700 mid-transfer and 800 at the end (example numbers)", () => {
  assert.equal(total(mineAt(0, "commit")), 800);
  assert.equal(total(mineAt(1, "commit")), 700);
  assert.equal(total(mineAt(5, "commit")), 800);
  assert.equal(total(mineAt(END_STEP, "commit")), 800);
  assert.equal(total(mineAt(END_STEP, "rollback")), 800);
});

test("the savepoint stays defined after ROLLBACK TO and ends with the transaction", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(savepoints), [0, 0, 1, 1, 1, 1, 0]);
  assert.equal(hiddenCount(5, "commit"), 2);
  assert.equal(statement(6, "commit"), "COMMIT");
  assert.equal(statement(6, "rollback"), "ROLLBACK");
});

test("the transactions def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "transactions");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, END_STEP + 1);
});

test("captions have at most 40 words and changed lines at most 8", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn));
});

test("the chips follow the ending on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "commit", "rollback"]) {
      const chips = transactionsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(transactionsChips(5, undefined)[0]?.value, "400·200·200");
  assert.equal(transactionsChips(5, "commit")[1]?.value, "500·200·100");
  assert.equal(transactionsChips(6, "commit")[1]?.value, "400·200·200");
  assert.equal(transactionsChips(6, "rollback")[1]?.value, "500·200·100");
  assert.equal(transactionsChips(1, "commit")[2]?.value, "700");
  assert.equal(transactionsChips(4, "commit")[3]?.value, "1");
});
