import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-fundamentals-levels.ts";
import { fundamentalsLevelsChips } from "../lib/visuals/fundamentals-levels-chips.ts";
import { clampTop, counts, fmtMs, layerSum, MAX_TOP, MIN_TOP, STEP_TOP, topSharePercent, totalMs, TOTAL_TESTS } from "../lib/visuals/fundamentals-levels.ts";

test("the counts always add up to 100 tests", () => {
  for (let top = MIN_TOP; top <= MAX_TOP; top += STEP_TOP) {
    const c = counts(top);
    assert.equal(c.unit + c.integration + c.e2e, TOTAL_TESTS);
    assert.ok(c.unit > 0);
  }
  assert.deepEqual({ ...counts(10) }, { unit: 70, integration: 20, e2e: 10 });
  assert.deepEqual({ ...counts(70) }, { unit: 10, integration: 20, e2e: 70 });
});

test("the aha: a pyramid runs in 310.7 s, a top-heavy suite in 2110.1 s", () => {
  assert.equal(totalMs(10), 310700);
  assert.equal(totalMs(70), 2110100);
  assert.ok(totalMs(10) < totalMs(70));
});

test("moving tests down always cuts the run time", () => {
  let last = 0;
  for (let top = MIN_TOP; top <= MAX_TOP; top += STEP_TOP) {
    assert.ok(totalMs(top) > last);
    last = totalMs(top);
  }
});

test("the top layer takes most of the time", () => {
  assert.equal(topSharePercent(10), 97);
  assert.ok(topSharePercent(70) > 99);
});

test("time and sum text", () => {
  assert.equal(fmtMs(10), "10 ms");
  assert.equal(fmtMs(30000), "30 s");
  assert.equal(fmtMs(310700), "5 min 11 s");
  assert.equal(layerSum("unit", 10), "70 × 10 ms = 700 ms");
  assert.equal(clampTop(1000), MAX_TOP);
  assert.equal(clampTop(NaN), 10);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "fundamentals-levels");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const ch of s.changed ?? []) assert.ok(ch.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((x) => x.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, MIN_TOP, 10, 40, MAX_TOP]) {
      const chips = fundamentalsLevelsChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(fundamentalsLevelsChips(0, undefined)[0]?.value, "70 / 20 / 10");
  assert.equal(fundamentalsLevelsChips(0, 70)[0]?.value, "10 / 20 / 70");
  assert.equal(fundamentalsLevelsChips(3, 10)[1]?.value, "5 min 11 s");
  assert.equal(fundamentalsLevelsChips(3, 70)[1]?.value, "35 min 10 s");
  assert.equal(fundamentalsLevelsChips(5, 10)[2]?.value, "97 %");
});
