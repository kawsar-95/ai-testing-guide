import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-reading-results.ts";
import { k6ReadingResultsChips } from "../lib/visuals/k6-reading-results-chips.ts";
import { FAST_MS, MAX_SLOW, MIN_SLOW, SLOW_MS, p95JumpsAt, statsFor, thresholdPasses } from "../lib/visuals/k6-reading-results.ts";

test("the page's example: 92 at 65 ms and 8 at 3 s give avg about 300, med 65, p95 3 s", () => {
  const s = statsFor(8);
  assert.equal(s.fast, 92);
  assert.equal(s.avg, 300);
  assert.equal(s.med, 65);
  assert.equal(s.p95, SLOW_MS);
  assert.equal(s.p99, SLOW_MS);
});

test("the aha: p95 jumps at 6 slow requests while the average stays below 360 ms", () => {
  assert.equal(p95JumpsAt(), 6);
  assert.equal(statsFor(5).p95, FAST_MS);
  assert.equal(statsFor(6).p95, SLOW_MS);
  for (let n = MIN_SLOW; n <= MAX_SLOW; n++) assert.ok(statsFor(n).avg < 360);
});

test("the average grows slowly and p99 jumps before p95", () => {
  assert.equal(statsFor(0).avg, FAST_MS);
  assert.equal(statsFor(1).p99, FAST_MS);
  assert.equal(statsFor(2).p99, SLOW_MS);
  assert.ok(statsFor(10).avg > statsFor(1).avg);
  assert.equal(statsFor(10).max, SLOW_MS);
});

test("the threshold p(95)<200 passes up to 5 slow requests and fails from 6", () => {
  assert.equal(thresholdPasses(0), true);
  assert.equal(thresholdPasses(5), true);
  assert.equal(thresholdPasses(6), false);
  assert.equal(thresholdPasses(8), false);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-reading-results");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});

test("every def text has real Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist on every step and follow the slider", () => {
  for (let st = 0; st < DEF.steps.length; st++) {
    for (const live of [undefined, ...Array.from({ length: MAX_SLOW - MIN_SLOW + 1 }, (_, i) => i + MIN_SLOW)]) {
      const chips = k6ReadingResultsChips(st, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(k6ReadingResultsChips(0, undefined)[0]?.value, "8 / 100");
  assert.equal(k6ReadingResultsChips(0, 3)[0]?.value, "3 / 100");
});

test("chip numbers come from the rules", () => {
  const at8 = k6ReadingResultsChips(4, 8);
  assert.equal(at8.length, 4);
  assert.deepEqual(at8.map((c) => c.value), ["8 / 100", "300 ms", "3000 ms", "3000 ms"]);
  const at3 = k6ReadingResultsChips(4, 3);
  assert.deepEqual(at3.map((c) => c.value), ["3 / 100", "153 ms", "65 ms", "3000 ms"]);
  assert.equal(k6ReadingResultsChips(0, 8)[1]?.value, "65 ms");
});
