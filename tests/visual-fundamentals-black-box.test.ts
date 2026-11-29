import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-fundamentals-black-box.ts";
import { fundamentalsBlackBoxChips } from "../lib/visuals/fundamentals-black-box-chips.ts";
import {
  BOUNDARIES,
  bugCaught,
  bugTests,
  bvaCoverage,
  bvaValues,
  failingTests,
  partitionOf,
  runValues,
  threeValueSet,
  twoValueSet,
} from "../lib/visuals/fundamentals-black-box.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("the 18 to 100 field has 3 partitions and 4 boundary values", () => {
  assert.deepEqual([partitionOf(17), partitionOf(18), partitionOf(100), partitionOf(101)], [0, 1, 1, 2]);
  assert.deepEqual(BOUNDARIES, [17, 18, 100, 101]);
});

test("2-value BVA tests 4 values, 3-value BVA tests 8 values", () => {
  assert.deepEqual(twoValueSet(), [17, 18, 100, 101]);
  assert.deepEqual(threeValueSet(), [16, 17, 18, 19, 99, 100, 101, 102]);
  assert.equal(bvaValues("two").length, 4);
  assert.equal(bvaValues("three").length, 8);
});

test("the 2-value set gives 4 / 8 = 50% of the 3-value coverage", () => {
  assert.deepEqual(bvaCoverage("two"), { hit: 4, total: 8, percent: 50 });
  assert.equal(bvaCoverage("three").percent, 100);
});

test("the aha: 10 and 11 miss the x = 10 bug, adding 9 catches it", () => {
  assert.deepEqual(bugTests("two"), [10, 11]);
  assert.deepEqual(bugTests("three"), [9, 10, 11]);
  assert.equal(bugCaught("two"), false);
  assert.equal(bugCaught("three"), true);
  assert.deepEqual(failingTests("three"), [9]);
});

test("tests run only on the test steps", () => {
  assert.equal(runValues(1, "two").length, 0);
  assert.equal(runValues(4, "three").length, 8);
  assert.equal(runValues(6, "two").length, 2);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "fundamentals-black-box");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(t.en && BANGLA.test(t.bn), t.en);
});

test("chips exist on every step and follow the switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "two", "three"]) {
      const chips = fundamentalsBlackBoxChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && BANGLA.test(c.label.bn) && c.value);
    }
  }
  assert.equal(fundamentalsBlackBoxChips(4, "two")[0]?.value, "4");
  assert.equal(fundamentalsBlackBoxChips(4, "three")[0]?.value, "8");
  assert.equal(fundamentalsBlackBoxChips(5, undefined)[1]?.value, "4 / 8");
  assert.equal(fundamentalsBlackBoxChips(5, "three")[1]?.value, "8 / 8");
  assert.equal(fundamentalsBlackBoxChips(6, "two")[2]?.value, "0 / 1");
  assert.equal(fundamentalsBlackBoxChips(6, "three")[2]?.value, "1 / 1");
});
