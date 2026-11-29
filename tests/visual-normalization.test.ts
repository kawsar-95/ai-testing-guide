import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-normalization.ts";
import { normalizationChips } from "../lib/visuals/normalization-chips.ts";
import { COPIES, joins, readTables, staleAfterFailure, tablesAt, writesForMove, writtenBeforeFailure } from "../lib/visuals/normalization.ts";

test("tables go 1, 1, 2, 3 through the three normal forms", () => {
  assert.deepEqual([0, 1, 2, 3].map(tablesAt), [1, 1, 2, 3]);
  assert.equal(tablesAt(6), 3);
});

test("joins per read are tables - 1", () => {
  assert.equal(joins(3, false), 2);
  assert.equal(joins(0, false), 0);
  assert.equal(readTables(4, false), 3);
});

test("the aha: normalized writes 1 row and reads with 2 joins, denormalized reads with 0 joins and writes every copy", () => {
  assert.equal(writesForMove(false), 1);
  assert.equal(writesForMove(true), COPIES);
  assert.equal(joins(4, false), 2);
  assert.equal(joins(4, true), 0);
});

test("a write that fails on the last row leaves 1 stale copy only when denormalized", () => {
  assert.equal(COPIES, 40);
  assert.equal(writtenBeforeFailure(true), 39);
  assert.equal(staleAfterFailure(true), 1);
  assert.equal(staleAfterFailure(false), 0);
});

test("the switch does not change a read before step 4", () => {
  for (let s = 0; s < 4; s++) assert.equal(joins(s, true), joins(s, false));
});

test("chips exist for every step and every switch value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = normalizationChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the switch", () => {
  assert.equal(normalizationChips(4, false)[1]?.value, "2");
  assert.equal(normalizationChips(4, true)[1]?.value, "0");
  assert.equal(normalizationChips(5, false)[2]?.value, "1 / 40");
  assert.equal(normalizationChips(5, true)[2]?.value, "40 / 40");
  assert.equal(normalizationChips(6, true)[3]?.value, "1");
  assert.equal(normalizationChips(6, undefined)[3]?.value, "0");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "normalization");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
