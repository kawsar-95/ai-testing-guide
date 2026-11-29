import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-custom-metrics.ts";
import { k6CustomMetricsChips } from "../lib/visuals/k6-custom-metrics-chips.ts";
import {
  MAX_FAILED,
  TOTAL,
  clampFailed,
  counterCount,
  failedIndices,
  failedThresholds,
  percentile,
  rateText,
  rateValue,
  testPasses,
  thresholdPass,
  trendP95,
  WAIT_MS,
} from "../lib/visuals/k6-custom-metrics.ts";

test("the page's thresholds all pass with no failed request", () => {
  assert.deepEqual(thresholdPass(0), { counter: true, gauge: true, rate: true, trend: true });
  assert.equal(testPasses(0), true);
});

test("the aha: 1 failed request in 100 gives rate 0.01, which is not under 0.01, so the test fails", () => {
  assert.equal(rateValue(1), 0.01);
  assert.equal(thresholdPass(1).rate, false);
  assert.equal(thresholdPass(1).counter, false);
  assert.equal(testPasses(1), false);
  assert.equal(failedThresholds(1), 2);
});

test("gauge and trend thresholds pass at every slider value", () => {
  for (let k = 0; k <= MAX_FAILED; k++) {
    assert.equal(thresholdPass(k).gauge, true);
    assert.equal(thresholdPass(k).trend, true);
  }
});

test("counter is the failure count and rate is the share, 0.00 to 1.00", () => {
  assert.equal(counterCount(7), 7);
  assert.equal(rateText(0), "0.00");
  assert.equal(rateText(10), "0.10");
  assert.ok(rateValue(MAX_FAILED) <= 1);
});

test("p95 of the example waiting times is 488 ms and the percentile uses nearest rank", () => {
  assert.equal(WAIT_MS.length, TOTAL);
  assert.equal(trendP95(), 488);
  assert.equal(percentile([1, 2, 3, 4], 50), 2);
  assert.equal(percentile([5], 95), 5);
});

test("failed positions are distinct, in range and match the count", () => {
  for (let k = 0; k <= MAX_FAILED; k++) {
    const idx = failedIndices(k);
    assert.equal(idx.length, k);
    assert.equal(new Set(idx).size, k);
    for (const i of idx) assert.ok(i >= 0 && i < TOTAL);
  }
  assert.equal(clampFailed(99), MAX_FAILED);
  assert.equal(clampFailed("x"), 0);
  assert.equal(clampFailed(-3), 0);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-custom-metrics");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/, t.en);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: MAX_FAILED + 1 }, (_, k) => k)]) {
      const chips = k6CustomMetricsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4, `step ${s}`);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the slider", () => {
  const at = (s: number, live: unknown) => k6CustomMetricsChips(s, live).map((c) => c.value);
  assert.deepEqual(at(0, 3), ["3 / 100", "100"]);
  assert.ok(at(4, 3).includes("0.03"));
  assert.ok(at(4, 0).includes("0.00"));
  assert.ok(at(5, 0).includes("488 ms"));
  assert.ok(at(7, 0).includes("0 / 4"));
  assert.ok(at(7, 1).includes("2 / 4"));
});
