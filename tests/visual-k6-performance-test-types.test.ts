import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-performance-test-types.ts";
import { k6PerformanceTestTypesChips } from "../lib/visuals/k6-performance-test-types-chips.ts";
import {
  CAPACITY_VUS,
  DURATIONS_MIN,
  MEM_FULL_MINUTES,
  NORMAL_VUS,
  SPIKE_VUS,
  STRESS_VUS,
  memoryFull,
  memoryPct,
  ofLimitPct,
  peakVus,
  shapeFor,
  verdictFor,
} from "../lib/visuals/k6-performance-test-types.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("the example numbers: limit 300, normal 200, stress 400, spike 500", () => {
  assert.equal(CAPACITY_VUS, 300);
  assert.ok(NORMAL_VUS < CAPACITY_VUS && CAPACITY_VUS < STRESS_VUS && STRESS_VUS < SPIKE_VUS);
  assert.equal(STRESS_VUS, NORMAL_VUS * 2);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(peakVus), [200, 300, 400, 500, 200, 200, 10]);
  assert.equal(ofLimitPct(2), 133);
});

test("the aha: a 10 minute soak run looks fine, 12 hours runs out of memory", () => {
  assert.equal(memoryPct(10), 41);
  assert.equal(memoryFull(10), false);
  assert.equal(memoryPct(360), 76);
  assert.equal(memoryPct(720), 100);
  assert.equal(memoryFull(720), true);
  assert.equal(MEM_FULL_MINUTES, 600);
  assert.equal(verdictFor(4, 1), "ok");
  assert.equal(verdictFor(4, DURATIONS_MIN.length - 1), "memory");
});

test("memory only grows with run length", () => {
  let last = 0;
  for (const m of DURATIONS_MIN) {
    assert.ok(memoryPct(m) >= last);
    last = memoryPct(m);
  }
});

test("verdicts: load ok, capacity at the limit, stress and spike overload, volume ok", () => {
  assert.equal(verdictFor(0, 0), "ok");
  assert.equal(verdictFor(1, 0), "limit");
  assert.equal(verdictFor(2, 0), "overload");
  assert.equal(verdictFor(3, 0), "overload");
  assert.equal(verdictFor(6, 6), "ok");
});

test("load shapes: spike is much faster than stress, volume has no user shape", () => {
  const rise = (s: number) => {
    const p = shapeFor(s);
    const top = Math.max(...p.map((x) => x.v));
    const first = p.find((x) => x.v === top)!;
    const before = p[p.indexOf(first) - 1]!;
    return first.t - before.t;
  };
  assert.ok(rise(3) < rise(2) / 5);
  assert.equal(shapeFor(6).length, 0);
  assert.equal(Math.max(...shapeFor(3).map((x) => x.v)), SPIKE_VUS);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...DURATIONS_MIN.map((_, i) => i)]) {
      const chips = k6PerformanceTestTypesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && BANGLA.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the slider in the soak steps", () => {
  const short = k6PerformanceTestTypesChips(4, 1);
  const long = k6PerformanceTestTypesChips(4, 6);
  assert.equal(short[2]?.value, "10 min");
  assert.equal(short[3]?.value, "41 %");
  assert.equal(long[2]?.value, "12 h");
  assert.equal(long[3]?.value, "100 %");
  assert.equal(k6PerformanceTestTypesChips(2, 0)[0]?.value, "400 / 300");
  assert.equal(k6PerformanceTestTypesChips(6, 0)[2]?.value, "50 GB");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-performance-test-types");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla and the learn steps are in range", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(t.en && BANGLA.test(t.bn), t.en);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
