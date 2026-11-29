import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-quality-metrics.ts";
import { aiQualityMetricsChips } from "../lib/visuals/ai-quality-metrics-chips.ts";
import { REQUESTS, average, costUsd, hallucinationRate, latencies, p95, slowShare } from "../lib/visuals/ai-quality-metrics.ts";

test("there are 20 requests and slow ones are 8 s, fast ones 1 s", () => {
  assert.equal(latencies(0).length, REQUESTS);
  assert.equal(latencies(3).filter((v) => v === 8).length, 3);
  assert.equal(latencies(3).filter((v) => v === 1).length, 17);
});

test("the aha: P95 stays 1 s for one slow request and jumps to 8 s for two", () => {
  assert.equal(p95(0), 1);
  assert.equal(p95(1), 1);
  assert.equal(p95(2), 8);
  assert.equal(p95(4), 8);
});

test("the average moves only a little while P95 jumps", () => {
  assert.equal(average(0), 1);
  assert.equal(average(1), 1.35);
  assert.equal(average(2), 1.7);
  assert.equal(average(4), 2.4);
  assert.ok(average(2) - average(1) < 0.5);
  assert.ok(p95(2) - p95(1) >= 7);
});

test("hallucination rate is 1 - mean score", () => {
  assert.equal(hallucinationRate(0.92), 0.08);
  assert.equal(hallucinationRate(1), 0);
});

test("cost is tokens times price: 1200 in and 300 out is $0.0081", () => {
  assert.equal(costUsd(), 0.0081);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-quality-metrics");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    const n = (s.changed ?? []).length;
    assert.ok(n >= 1 && n <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  for (const s of DEF.steps) assert.match(s.body.bn, /[\u0980-\u09FF]/);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3, 4]) {
      const chips = aiQualityMetricsChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(aiQualityMetricsChips(5, 1)[1]?.value, "1 s");
  assert.equal(aiQualityMetricsChips(5, 2)[1]?.value, "8 s");
  assert.equal(aiQualityMetricsChips(5, 2)[0]?.value, "1.7 s");
  assert.equal(aiQualityMetricsChips(5, undefined)[0]?.value, "1.35 s");
  assert.equal(slowShare(2), "2 / 20");
  assert.equal(aiQualityMetricsChips(6, 1)[2]?.value, "$0.0081");
});
