import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-vector-db-quality-performance.ts";
import { vectorDbQualityPerformanceChips } from "../lib/visuals/vector-db-quality-performance-chips.ts";
import {
  DEFAULT_EF,
  EF_LEVELS,
  LAG_MS,
  WIDE_EF,
  corpusIdxFor,
  found,
  isLagScene,
  latencyMs,
  nearestEf,
  queryAtMs,
  recallPct,
} from "../lib/visuals/vector-db-quality-performance.ts";

test("the aha: at a fixed ef_search recall falls from the page's 95% to 70% as the corpus grows", () => {
  assert.equal(recallPct(DEFAULT_EF, 0), 95);
  assert.equal(recallPct(DEFAULT_EF, 2), 70);
  assert.ok(recallPct(DEFAULT_EF, 0) > recallPct(DEFAULT_EF, 1));
  assert.ok(recallPct(DEFAULT_EF, 1) > recallPct(DEFAULT_EF, 2));
});

test("a wider ef_search raises recall and latency at every corpus size", () => {
  for (let c = 0; c < 3; c++) {
    for (let i = 1; i < EF_LEVELS.length; i++) {
      const lo = EF_LEVELS[i - 1] ?? 0;
      const hi = EF_LEVELS[i] ?? 0;
      assert.ok(recallPct(hi, c) > recallPct(lo, c));
      assert.ok(latencyMs(hi, c) > latencyMs(lo, c));
    }
  }
  assert.equal(recallPct(WIDE_EF, 2), 91);
  assert.equal(latencyMs(WIDE_EF, 2), 98);
  assert.equal(latencyMs(DEFAULT_EF, 2), 26);
});

test("a larger corpus is slower at the same ef_search", () => {
  assert.ok(latencyMs(DEFAULT_EF, 2) > latencyMs(DEFAULT_EF, 0));
});

test("the index lag hides the document from a query at once, not from one that waits", () => {
  assert.equal(isLagScene(4), false);
  assert.equal(isLagScene(5), true);
  assert.equal(queryAtMs(5), 100);
  assert.equal(found(5), false);
  assert.equal(found(6), true);
  assert.ok(queryAtMs(5) < LAG_MS && queryAtMs(6) >= LAG_MS);
});

test("nearestEf and corpusIdxFor clamp odd input", () => {
  assert.equal(nearestEf(undefined), DEFAULT_EF);
  assert.equal(nearestEf(100), 128);
  assert.equal(nearestEf(9999), 256);
  assert.equal(corpusIdxFor(0), 0);
  assert.equal(corpusIdxFor(6), 2);
});

test("the def has 5 to 8 steps, the right id and captions of at most 40 words", () => {
  assert.equal(DEF.id, "vector-db-quality-performance");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.split(/\s+/).length <= 50, s.title.en);
    const changed = s.changed ?? [];
    assert.ok(changed.length >= 1 && changed.length <= 2);
    for (const c of changed) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
});

test("every def text has real Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const learn = DEF.learn ?? [];
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...learn.map((l) => l.text)];
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.ok(bangla.test(t.bn), t.en);
  }
});

test("learn items point at steps in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every ef_search value, and follow the slider", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...EF_LEVELS]) {
      const chips = vectorDbQualityPerformanceChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  const recallAt = (ef: number) => vectorDbQualityPerformanceChips(2, ef).find((c) => c.label.en === "Recall@k")?.value;
  assert.equal(recallAt(64), "70%");
  assert.equal(recallAt(256), "91%");
  assert.equal(vectorDbQualityPerformanceChips(4, 256).find((c) => c.label.en === "Latency")?.value, "98 ms");
  assert.equal(vectorDbQualityPerformanceChips(5, undefined).find((c) => c.label.en === "Index lag")?.value, "800 ms");
});
