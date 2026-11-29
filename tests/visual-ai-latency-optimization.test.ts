import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-latency-optimization.ts";
import { aiLatencyOptimizationChips } from "../lib/visuals/ai-latency-optimization-chips.ts";
import { HANDBOOK_TOKENS, STEP, cacheState, cachedTokens, firstTextSeconds, segments, totalSeconds, wastedSeconds } from "../lib/visuals/ai-latency-optimization.ts";

const off = { stream: false, cache: false, parallel: false };
const on = { stream: true, cache: true, parallel: true };
const LIVES: unknown[] = [undefined, off, on, { stream: true, cache: false, parallel: false }, { stream: false, cache: true, parallel: true }];

test("the baseline is the page's 9 seconds, with text only at the end", () => {
  assert.equal(totalSeconds(0, undefined), 9);
  assert.equal(firstTextSeconds(0, undefined), 9);
});

test("streaming alone: first text early, total unchanged", () => {
  const live = { stream: true, cache: false, parallel: false };
  assert.equal(firstTextSeconds(1, live), 4.5);
  assert.equal(totalSeconds(1, live), 9);
});

test("caching shortens the read segment by 2 s and caches 6,000 tokens", () => {
  const live = { stream: false, cache: true, parallel: false };
  assert.equal(cacheState(2, live), "hit");
  assert.equal(cachedTokens(2, live), HANDBOOK_TOKENS);
  assert.equal(HANDBOOK_TOKENS, 6000);
  assert.equal(totalSeconds(2, live), 7);
});

test("parallel work hides the screen segment", () => {
  assert.equal(totalSeconds(3, off), 9);
  assert.equal(totalSeconds(3, { stream: false, cache: false, parallel: true }), 8);
  assert.equal(totalSeconds(3, on), 6);
  const s = segments(3, on);
  assert.equal(s.find((x) => x.id === "screen")?.start, s.find((x) => x.id === "read")?.start);
});

test("a flagged question cancels the answer and throws work away", () => {
  assert.equal(totalSeconds(STEP.flagged, on), 1);
  assert.ok(wastedSeconds(STEP.flagged, on) > 0);
  assert.equal(wastedSeconds(STEP.flagged, { ...on, parallel: false }), 0);
});

test("the cache misses when the question comes first", () => {
  assert.equal(cacheState(STEP.miss, on), "miss");
  assert.equal(cachedTokens(STEP.miss, on), 0);
  assert.equal(totalSeconds(STEP.miss, on), 8);
});

test("the batch step shows the page's 50 % and 24 h", () => {
  const chips = aiLatencyOptimizationChips(STEP.batch, on);
  assert.ok(chips.some((c) => c.value === "-50 %"));
  assert.ok(chips.some((c) => c.value === "≤ 24 h"));
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of LIVES) {
      const chips = aiLatencyOptimizationChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(aiLatencyOptimizationChips(0, off)[1]?.value, "9 s");
  assert.notEqual(aiLatencyOptimizationChips(3, on)[1]?.value, aiLatencyOptimizationChips(3, off)[1]?.value);
});

test("the def has 5 to 8 steps, short captions, and learn steps in range", () => {
  assert.equal(DEF.id, "ai-latency-optimization");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
