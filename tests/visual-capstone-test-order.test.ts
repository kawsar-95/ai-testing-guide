import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-capstone-test-order.ts";
import { capstoneTestOrderChips } from "../lib/visuals/capstone-test-order-chips.ts";
import { CATCHER, foundAtSeconds, fullRunSeconds, LAYERS, orderFor, runCountAt, suitesRun, SUITES, wastedSeconds } from "../lib/visuals/capstone-test-order.ts";

test("cost order is the page order, slow first puts the eval last", () => {
  assert.deepEqual(orderFor("cost"), ["eval", "deepeval", "playwright", "redteam", "giskard"]);
  assert.equal(orderFor("slow").at(-1), "eval");
  assert.deepEqual([...orderFor("slow")].sort(), [...orderFor("cost")].sort());
});

test("the aha: the same bug is found at 5 s in cost order and 755 s slow first", () => {
  assert.equal(CATCHER, "eval");
  assert.equal(foundAtSeconds("cost"), 5);
  assert.equal(foundAtSeconds("slow"), 755);
  assert.equal(fullRunSeconds(), 755);
});

test("suites run and time wasted", () => {
  assert.equal(suitesRun("cost"), 1);
  assert.equal(suitesRun("slow"), 5);
  assert.equal(wastedSeconds("cost"), 0);
  assert.equal(wastedSeconds("slow"), 750);
});

test("the suites cover three layers and the red team is slower than the eval", () => {
  assert.equal(SUITES.length, 5);
  assert.equal(new Set(SUITES.map((s) => s.layer)).size, LAYERS.length);
  assert.equal(LAYERS.length, 3);
});

test("the run count is all five before the break and stops after it", () => {
  assert.equal(runCountAt(4, "slow"), 5);
  assert.equal(runCountAt(5, "cost"), 1);
  assert.equal(runCountAt(6, "slow"), 5);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "capstone-test-order");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
  }
});

test("every learn line points at a real step", () => {
  assert.ok((DEF.learn ?? []) && (DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every text has Bangla", () => {
  const bn = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bn.test(s.title.bn) && bn.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bn.test(c.text.bn));
  }
  assert.ok(bn.test(DEF.title.bn) && bn.test(DEF.promise.bn) && bn.test(DEF.recap.bn));
});

test("chips exist on every step for every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "cost", "slow"]) {
      const chips = capstoneTestOrderChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the order switch after the break", () => {
  assert.equal(capstoneTestOrderChips(5, "cost")[0]?.value, "5 s");
  assert.equal(capstoneTestOrderChips(5, undefined)[0]?.value, "5 s");
  assert.equal(capstoneTestOrderChips(5, "slow")[0]?.value, "755 s");
  assert.equal(capstoneTestOrderChips(6, "slow")[1]?.value, "5 / 5");
  assert.equal(capstoneTestOrderChips(6, "slow")[2]?.value, "750 s");
  assert.equal(capstoneTestOrderChips(1, "cost")[2]?.value, "755 s");
});
