import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-case-study-deadlock.ts";
import { k6CaseStudyDeadlockChips } from "../lib/visuals/k6-case-study-deadlock-chips.ts";
import {
  FAILED_REQUESTS,
  LIMIT_MS,
  TOTAL_REQUESTS,
  WINDOWS,
  failedPctOfRun,
  failingWindows,
  failuresSoFar,
  p95AllUnderLimit,
  visibleCount,
  windowStats,
  worstP95,
} from "../lib/visuals/k6-case-study-deadlock.ts";

test("four windows run 2, 3, 4 and 4 flows: 13 in all", () => {
  assert.deepEqual(WINDOWS.map((w) => w.flows), [2, 3, 4, 4]);
  assert.equal(WINDOWS.reduce((s, w) => s + w.flows, 0), 13);
});

test("the aha: every p95 is under 1000 ms, yet w2 and w3 fail", () => {
  assert.ok(p95AllUnderLimit());
  assert.equal(Math.max(...WINDOWS.map((w) => w.worstP95)), 417.9);
  assert.ok(417.9 < LIMIT_MS);
  assert.deepEqual(failingWindows(), ["w2", "w3"]);
});

test("failures per window add up to the page's 64 of 402, and 15.24% of 420", () => {
  assert.equal(windowStats("w2").failures, 14);
  assert.equal(windowStats("w3").failures, 50);
  assert.equal(windowStats("w3").requests, 124);
  assert.equal(windowStats("w4").failures, 0);
  assert.equal(failuresSoFar(7), FAILED_REQUESTS);
  assert.equal(TOTAL_REQUESTS, 420);
  assert.equal(failedPctOfRun(), 15.24);
});

test("w3 and w4 have the same load but only w3 fails", () => {
  assert.equal(windowStats("w3").flows, windowStats("w4").flows);
  assert.ok(windowStats("w3").failures > 0);
  assert.equal(windowStats("w4").failures, 0);
  assert.equal(windowStats("w3").peakPct, 58.06);
});

test("windows appear one by one, and the worst p95 follows", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(visibleCount), [0, 1, 2, 3, 4, 4, 4, 4]);
  assert.equal(worstP95(1), 291.5);
  assert.equal(worstP95(4), 417.9);
});

test("the def has 5 to 8 steps, the right id, and short captions", () => {
  assert.equal(DEF.id, "k6-case-study-deadlock");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn));
});

test("the chips follow the view switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "both", "p95"]) {
      const chips = k6CaseStudyDeadlockChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(k6CaseStudyDeadlockChips(4, "both")[0]?.value, "417.9 / 1000 ms");
  assert.equal(k6CaseStudyDeadlockChips(4, "both")[1]?.value, "64 / 402");
  assert.equal(k6CaseStudyDeadlockChips(4, "p95")[1]?.value, "?");
});

test("the last step shows the run's 15.24% and the 64 HTTP 500s", () => {
  const chips = k6CaseStudyDeadlockChips(7, "both");
  assert.equal(chips.length, 4);
  assert.equal(chips[2]?.value, "15.24%");
  assert.equal(chips[3]?.value, "64");
  assert.equal(k6CaseStudyDeadlockChips(7, "p95").length, 2);
});
