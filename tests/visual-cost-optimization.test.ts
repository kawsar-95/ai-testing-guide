import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-cost-optimization.ts";
import { costOptimizationChips } from "../lib/visuals/cost-optimization-chips.ts";
import { BASELINE_TOTAL, DEFAULT_TOGGLES, LIMIT_USD, billAt, parseLive } from "../lib/visuals/cost-optimization.ts";

test("the baseline is $60 input + $50 output = $110", () => {
  const b = billAt(0);
  assert.equal(b.input, 60);
  assert.equal(b.output, 50);
  assert.equal(b.total, 110);
  assert.equal(BASELINE_TOTAL, 110);
});

test("the aha: caching 2,500 tokens gives $62.50, 43 % less", () => {
  const b = billAt(2);
  assert.equal(b.cached, 2.5);
  assert.equal(b.input, 10);
  assert.equal(b.input + b.cached, 12.5);
  assert.equal(b.total, 62.5);
  assert.equal(b.savedPct, 43);
});

test("batch halves the cached bill, a cap cuts the output", () => {
  assert.equal(billAt(4).total, 31.25);
  assert.equal(billAt(5).total, 26.25);
  assert.equal(billAt(5).output, 20);
});

test("a cache miss at step 7 pays full input and goes over the limit", () => {
  const b = billAt(7);
  assert.equal(b.cachedTokens, 0);
  assert.equal(b.total, 50);
  assert.ok(b.total > LIMIT_USD);
  assert.equal(b.overLimit, true);
  assert.equal(billAt(6).overLimit, false);
});

test("the cost never rises when the cached tokens rise", () => {
  let last = Infinity;
  for (let c = 0; c <= 2500; c += 500) {
    const t = billAt(3, { ...DEFAULT_TOGGLES, cached: c }).total;
    assert.ok(t <= last);
    last = t;
  }
  assert.equal(billAt(3, { ...DEFAULT_TOGGLES, cached: 0 }).total, 110);
});

test("parseLive keeps defaults for bad input and clamps the slider", () => {
  assert.deepEqual(parseLive(undefined), DEFAULT_TOGGLES);
  assert.equal(parseLive({ cached: 9999 }).cached, 2500);
  assert.equal(parseLive({ cache: false }).cache, false);
});

test("chips exist for every step and every live value", () => {
  const lives: unknown[] = [undefined, DEFAULT_TOGGLES];
  for (const cache of [true, false]) for (const batch of [true, false]) for (const cap of [true, false]) for (const cached of [0, 500, 1000, 1500, 2000, 2500]) lives.push({ cache, batch, cap, cached });
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of lives) {
      const chips = costOptimizationChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the control", () => {
  assert.equal(costOptimizationChips(0, undefined)[0]?.value, "$110.00");
  assert.equal(costOptimizationChips(2, undefined)[0]?.value, "$62.50");
  assert.equal(costOptimizationChips(3, { cache: true, batch: false, cap: false, cached: 2500 })[0]?.value, "$62.50");
  assert.equal(costOptimizationChips(3, { cache: true, batch: false, cap: false, cached: 2500 })[1]?.value, "43 %");
  assert.equal(costOptimizationChips(3, { cache: false, batch: false, cap: false, cached: 2500 })[0]?.value, "$110.00");
  assert.equal(costOptimizationChips(6, undefined).length, 4);
});

test("the def has 5 to 8 steps with the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "cost-optimization");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 45);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  for (const l of (DEF.learn ?? [])) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});
