import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-distributed-transactions.ts";
import { distributedTransactionsChips } from "../lib/visuals/distributed-transactions-chips.ts";
import {
  MAX_PREPARED_DEFAULT,
  STORES,
  clampFail,
  committedToUndo,
  compensationsNeeded,
  compensationsRun,
  halfDoneAtEnd,
  locksHeld,
  storeState,
} from "../lib/visuals/distributed-transactions.ts";

test("max_prepared_transactions is 0 by default, as the page says", () => {
  assert.equal(MAX_PREPARED_DEFAULT, 0);
  assert.equal(STORES.length, 3);
});

test("the aha: 2PC holds locks, a saga needs failed step minus 1 compensations", () => {
  for (const fail of [1, 2, 3]) {
    assert.equal(compensationsNeeded(fail), fail - 1);
    assert.equal(locksHeld(1, fail), 2);
    assert.equal(compensationsRun(6, fail), fail - 1);
  }
});

test("2PC: prepared stores hold locks, then ROLLBACK PREPARED releases them", () => {
  assert.equal(locksHeld(1, 3), 2);
  assert.equal(locksHeld(2, 3), 0);
  assert.equal(storeState(2, 0, 3), "rolledback");
  assert.equal(storeState(1, 2, 3), "refused");
});

test("when the manager dies the prepared stores keep their locks", () => {
  assert.equal(locksHeld(3, 3), 2);
  assert.equal(locksHeld(3, 1), 2);
});

test("a saga commits early steps, then compensates them", () => {
  assert.equal(committedToUndo(4, 3), 2);
  assert.equal(committedToUndo(5, 3), 2);
  assert.equal(committedToUndo(6, 3), 0);
  assert.equal(storeState(6, 1, 3), "compensated");
  assert.equal(storeState(6, 2, 3), "rejected");
  assert.equal(halfDoneAtEnd(2), 0);
});

test("failing the first step costs the saga nothing to undo", () => {
  assert.equal(committedToUndo(5, 1), 0);
  assert.equal(compensationsRun(6, 1), 0);
});

test("the failing step is clamped to 1..3", () => {
  assert.equal(clampFail(undefined), 3);
  assert.equal(clampFail(0), 1);
  assert.equal(clampFail(9), 3);
  assert.equal(clampFail(2.4), 2);
});

test("the def has 5 to 8 steps, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "distributed-transactions");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length <= 2);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has real Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips exist on every step and follow the failing step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 2, 3]) {
      const chips = distributedTransactionsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(distributedTransactionsChips(1, 3)[0]?.value, "2");
  assert.equal(distributedTransactionsChips(2, 3)[0]?.value, "0");
  assert.equal(distributedTransactionsChips(5, 3)[1]?.value, "2");
  assert.equal(distributedTransactionsChips(5, 2)[1]?.value, "1");
  assert.equal(distributedTransactionsChips(6, 3)[2]?.value, "2");
  assert.equal(distributedTransactionsChips(6, 1)[2]?.value, "0");
});
