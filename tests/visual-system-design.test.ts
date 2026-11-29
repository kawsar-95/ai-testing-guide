import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-system-design.ts";
import { systemDesignChips } from "../lib/visuals/system-design-chips.ts";
import { BATCH_PRICE_PCT, CAP, DEGRADE_MAX, LOAD_MAX, LOAD_MIN, LOAD_STEP, batchPrice, callsPerMin, capacityPct, errorsPerMin, hitsPerMin, loadAtStep, modeFor, servedPerMin } from "../lib/visuals/system-design.ts";

const LOADS: number[] = [];
for (let l = LOAD_MIN; l <= LOAD_MAX; l += LOAD_STEP) LOADS.push(l);

test("the cache absorbs 60 of 100 requests, leaving 40 model calls", () => {
  assert.equal(hitsPerMin(100), 60);
  assert.equal(callsPerMin(100), 40);
  assert.equal(capacityPct(100), 100);
});

test("the aha: full RAG, then degraded, then errors, in that order as load climbs", () => {
  assert.equal(modeFor(100), "full");
  assert.equal(modeFor(110), "degraded");
  assert.equal(modeFor(150), "degraded");
  assert.equal(modeFor(160), "errors");
  const order = { full: 0, degraded: 1, errors: 2 } as const;
  let last = 0;
  for (const l of LOADS) {
    assert.ok(order[modeFor(l)] >= last);
    last = order[modeFor(l)];
  }
  assert.equal(DEGRADE_MAX, 60);
});

test("errors start only after the degraded path is full", () => {
  for (const l of LOADS) {
    if (modeFor(l) !== "errors") assert.equal(errorsPerMin(l), 0);
    else assert.ok(errorsPerMin(l) > 0);
    assert.equal(servedPerMin(l) + errorsPerMin(l), callsPerMin(l));
  }
  assert.equal(errorsPerMin(200), 20);
});

test("batch price is 50% of standard", () => {
  assert.equal(BATCH_PRICE_PCT, 50);
  assert.equal(batchPrice(10), 5);
});

test("the default traffic of each step shows the story: full, full, degraded, errors", () => {
  assert.equal(modeFor(loadAtStep(0)), "full");
  assert.equal(modeFor(loadAtStep(4)), "full");
  assert.equal(modeFor(loadAtStep(5)), "degraded");
  assert.equal(modeFor(loadAtStep(6)), "errors");
});

test("the chips follow the slider on every step and every load", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...LOADS]) {
      const chips = systemDesignChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
  const calls = systemDesignChips(4, 100).find((c) => c.value === `40 / ${CAP}`);
  assert.ok(calls);
  assert.equal(systemDesignChips(4, 200).find((c) => c.label.en === "Capacity used")?.value, "200%");
  assert.equal(systemDesignChips(4, 100).find((c) => c.label.en === "Capacity used")?.value, "100%");
});

test("the chips use the step's own traffic without a slider value", () => {
  assert.equal(systemDesignChips(6, undefined).find((c) => c.label.en === "Capacity used")?.value, "200%");
  assert.equal(systemDesignChips(3, undefined).find((c) => c.label.en === "Batch price")?.value, "50%");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "system-design");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    const changed = s.changed ?? [];
    assert.ok(changed.length >= 1 && changed.length <= 2);
    for (const c of changed) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("the def text has Bangla everywhere and learn steps in range", () => {
  const bn = /[\u0980-\u09FF]/;
  assert.ok(bn.test(DEF.title.bn) && bn.test(DEF.promise.bn) && bn.test(DEF.recap.bn));
  for (const s of DEF.steps) assert.ok(bn.test(s.title.bn) && bn.test(s.body.bn));
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bn.test(l.text.bn));
  }
});
