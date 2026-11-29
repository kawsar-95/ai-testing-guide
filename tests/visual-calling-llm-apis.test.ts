import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-calling-llm-apis.ts";
import { callingLlmApisChips } from "../lib/visuals/calling-llm-apis-chips.ts";
import { FULL_MS, barFraction, firstTextMs, isBroken, outputTokens, stopReason, tickTimes, totalMs } from "../lib/visuals/calling-llm-apis.ts";

test("the aha: streaming shows the first text early, the total time is the same", () => {
  assert.equal(firstTextMs(true, 5), 420);
  assert.equal(firstTextMs(false, 5), 4400);
  assert.equal(totalMs(5), 4400);
  assert.ok(firstTextMs(true, 5) < firstTextMs(false, 5));
});

test("a full answer ends with end_turn and 200 output tokens", () => {
  assert.equal(stopReason(3), "end_turn");
  assert.equal(outputTokens(3), 200);
  assert.equal(FULL_MS, 4400);
});

test("a low max_tokens cuts the answer: 60 tokens, max_tokens, 1600 ms", () => {
  assert.equal(isBroken(6), true);
  assert.equal(isBroken(5), false);
  assert.equal(outputTokens(7), 60);
  assert.equal(stopReason(7), "max_tokens");
  assert.equal(totalMs(7), 1600);
  assert.ok(barFraction(totalMs(7)) < barFraction(totalMs(5)));
});

test("ticks: 20 for the full answer, 6 for the cut answer, all inside the bar", () => {
  assert.equal(tickTimes(5).length, 20);
  assert.equal(tickTimes(7).length, 6);
  for (const t of tickTimes(5)) assert.ok(t > 0 && t <= FULL_MS);
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "calling-llm-apis");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed?.length ?? 0) <= 2);
  }
});

test("every Text has Bangla and every learn step is in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.match(s.title.bn, bangla);
    assert.match(s.body.bn, bangla);
    for (const c of s.changed ?? []) assert.match(c.text.bn, /[\u0980-\u09FF]|\w/);
  }
  assert.match(DEF.recap.bn, bangla);
  assert.ok((DEF.learn?.length ?? 0) >= 3 && (DEF.learn?.length ?? 0) <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = callingLlmApisChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the stream switch", () => {
  const whole = callingLlmApisChips(5, false);
  const stream = callingLlmApisChips(5, true);
  assert.equal(callingLlmApisChips(5, undefined)[2]?.value, "4400 ms");
  assert.equal(whole[2]?.value, "4400 ms");
  assert.equal(stream[2]?.value, "420 ms");
  assert.equal(whole[3]?.value, stream[3]?.value);
  assert.equal(callingLlmApisChips(7, true)[1]?.value, "60");
  assert.equal(callingLlmApisChips(7, true)[3]?.value, "1600 ms");
});
