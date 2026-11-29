import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-inference-economics.ts";
import { inferenceEconomicsChips } from "../lib/visuals/inference-economics-chips.ts";
import { CALLS, GAP_MAX, GAP_MIN, READ_CALL, PLAIN_CALL, WRITE_CALL, cacheHolds, dollars, money, sceneFor, total, visibleRows } from "../lib/visuals/inference-economics.ts";

test("one call costs $0.056 without cache, $0.066 to write, $0.018 to read", () => {
  assert.equal(money(PLAIN_CALL), "$0.056");
  assert.equal(money(WRITE_CALL), "$0.066");
  assert.equal(money(READ_CALL), "$0.018");
  assert.ok(READ_CALL * 3 < PLAIN_CALL);
});

test("the night: $11.20 plain, $5.60 batch, $3.648 cached, $1.824 both", () => {
  assert.equal(CALLS, 200);
  assert.equal(money(total("plain", 200, 1)), "$11.20");
  assert.equal(money(total("batch", 200, 1)), "$5.60");
  assert.equal(money(total("cache", 200, 1)), "$3.648");
  assert.equal(money(total("both", 200, 1)), "$1.824");
});

test("the aha: a 6-minute gap erases the saving and costs more than no cache", () => {
  assert.equal(cacheHolds(5), true);
  assert.equal(cacheHolds(6), false);
  assert.equal(money(total("cache", 200, 6)), "$13.20");
  assert.equal(money(total("gap", 200, 1)), "$13.20");
  assert.ok(total("gap", 200, 1) > total("plain", 200, 1));
  assert.ok(total("cache", 200, 5) < total("plain", 200, 5));
});

test("the first call of a cached night costs more than a plain call", () => {
  assert.ok(total("cache", 1, 1) > total("plain", 1, 1));
  assert.equal(dollars(total("cache", 1, 1)), 0.066);
});

test("bars appear step by step", () => {
  assert.deepEqual(visibleRows(0), ["plain"]);
  assert.equal(visibleRows(7).length, 5);
  for (let s = 1; s <= 7; s++) assert.ok(visibleRows(s).length >= visibleRows(s - 1).length);
});

test("the DEF has 5 to 8 steps, the right id, and short captions", () => {
  assert.equal(DEF.id, "inference-economics");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.promise.bn) && bangla.test(DEF.title.bn));
});

test("chips exist for every step and every gap value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let gap = GAP_MIN; gap <= GAP_MAX; gap++) {
      const chips = inferenceEconomicsChips(s, gap);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
    assert.ok(inferenceEconomicsChips(s, undefined).length >= 2);
  }
});

test("chips follow the gap slider", () => {
  assert.equal(inferenceEconomicsChips(4, 1)[1]?.value, "$3.648");
  assert.equal(inferenceEconomicsChips(4, 6)[1]?.value, "$13.20");
  assert.equal(inferenceEconomicsChips(6, 3)[3]?.value, "3 min");
  assert.equal(inferenceEconomicsChips(0, undefined)[0]?.value, "$0.056");
  assert.equal(sceneFor(5, 8).total, total("both", 200, 8));
});
