import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-synthetic-data-dspy.ts";
import { syntheticDataDspyChips } from "../lib/visuals/synthetic-data-dspy-chips.ts";
import {
  CHECKS,
  GENERATED,
  KEPT_AFTER,
  REJECTED,
  badInSet,
  checksDone,
  errorPercent,
  finalSet,
  itemsAt,
  rowKept,
  rowStep,
  sampleBad,
} from "../lib/visuals/synthetic-data-dspy.ts";

test("the three checks are named as on the page", () => {
  assert.deepEqual([...CHECKS], ["supported", "answerable", "distinct"]);
});

test("example numbers: 20 x 5 = 100 generated, three checks leave 52", () => {
  assert.equal(GENERATED, 100);
  assert.deepEqual(KEPT_AFTER, { supported: 85, answerable: 78, distinct: 52 });
  assert.equal(finalSet(true), 52);
  assert.equal(REJECTED, 48);
});

test("the aha: without verification all 100 stay and 48 are bad", () => {
  assert.equal(finalSet(false), 100);
  assert.equal(badInSet(false), 48);
  assert.equal(badInSet(true), 0);
  assert.equal(itemsAt(7, false), 100);
  assert.equal(itemsAt(7, true), 52);
});

test("items shrink step by step with verification on and never when off", () => {
  const on = [0, 1, 2, 3, 4, 5, 6, 7].map((s) => itemsAt(s, true));
  assert.deepEqual(on, [0, 100, 100, 85, 78, 52, 52, 52]);
  for (let s = 1; s <= 7; s++) assert.equal(itemsAt(s, false), 100);
  assert.deepEqual([0, 3, 4, 5, 7].map((s) => checksDone(s, true)), [0, 1, 2, 3, 3]);
  assert.equal(checksDone(7, false), 0);
});

test("the human sample: 2 of 30 is 6.7%, unverified is much higher", () => {
  assert.equal(sampleBad(true), 2);
  assert.equal(errorPercent(true), "6.7%");
  assert.ok(sampleBad(false) > sampleBad(true));
  assert.equal(sampleBad(false), 14);
});

test("bar rows appear at the step that runs them", () => {
  assert.deepEqual([0, 1, 2, 3].map(rowStep), [1, 3, 4, 5]);
  assert.deepEqual([0, 1, 2, 3].map((r) => rowKept(r, true)), [100, 85, 78, 52]);
  assert.deepEqual([0, 1, 2, 3].map((r) => rowKept(r, false)), [100, 100, 100, 100]);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "synthetic-data-dspy");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    const n = (s.changed ?? []).length;
    assert.ok(n >= 1 && n <= 2);
  }
  const learn = DEF.learn ?? [];
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok(learn.length >= 3 && learn.length <= 5);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips follow the verification switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = syntheticDataDspyChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(syntheticDataDspyChips(5, undefined)[0]?.value, "52 / 100");
  assert.equal(syntheticDataDspyChips(5, true)[1]?.value, "3 / 3");
  assert.equal(syntheticDataDspyChips(5, false)[0]?.value, "100 / 100");
  assert.equal(syntheticDataDspyChips(5, false)[1]?.value, "0 / 3");
  assert.equal(syntheticDataDspyChips(6, true)[2]?.value, "6.7%");
  assert.equal(syntheticDataDspyChips(6, false)[2]?.value, "46.7%");
});
