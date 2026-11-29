import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-tokens-temperature-loop.ts";
import { tokensTemperatureLoopChips } from "../lib/visuals/tokens-temperature-loop-chips.ts";
import {
  CANDIDATES,
  DEFAULT_TENTHS,
  INPUT_TOKENS,
  MAX_TENTHS,
  MAX_TOKENS,
  MIN_TENTHS,
  clampTenths,
  effectiveTenths,
  generated,
  percents,
  probabilities,
  stopReason,
  topShare,
  topWinsOf10,
  winnerName,
} from "../lib/visuals/tokens-temperature-loop.ts";

test("temperature 0 is argmax: the top token takes everything and always wins", () => {
  assert.deepEqual(percents(0), [100, 0, 0, 0, 0]);
  assert.equal(topShare(0), 100);
  assert.equal(winnerName(0), "Red");
  assert.equal(topWinsOf10(0), 10);
});

test("the aha: a higher temperature flattens the bars and a lower token wins", () => {
  let last = 101;
  for (let t = MIN_TENTHS; t <= MAX_TENTHS; t++) {
    const share = topShare(t);
    assert.ok(share <= last);
    last = share;
  }
  assert.equal(topShare(10), 61);
  assert.ok(topShare(15) < topShare(10));
  assert.notEqual(winnerName(10), winnerName(0));
  assert.equal(winnerName(10), "Blue");
});

test("probabilities sum to 1 at every temperature", () => {
  for (let t = MIN_TENTHS; t <= MAX_TENTHS; t++) {
    const sum = probabilities(t).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1) < 1e-9);
    assert.equal(probabilities(t).length, CANDIDATES.length);
  }
});

test("the temperature in force: 1.0 to show scores, 0 at step 2, then the slider", () => {
  assert.equal(effectiveTenths(1, 3), DEFAULT_TENTHS);
  assert.equal(effectiveTenths(2, 15), 0);
  assert.equal(effectiveTenths(3, 15), 15);
  assert.equal(effectiveTenths(3, undefined), DEFAULT_TENTHS);
  assert.equal(clampTenths(99), MAX_TENTHS);
  assert.equal(clampTenths(-4), MIN_TENTHS);
});

test("the answer grows by one token, then is cut off at max_tokens", () => {
  assert.equal(generated(4, 10).length, 0);
  assert.equal(generated(5, 10).length, 1);
  assert.equal(generated(6, 10).length, MAX_TOKENS);
  assert.equal(stopReason(6), "max_tokens");
  assert.equal(stopReason(5), "end_turn");
  assert.equal(INPUT_TOKENS, 8);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "tokens-temperature-loop");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    assert.ok(((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("every def text has Bangla letters and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.ok(bangla.test(t.bn), t.bn);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every temperature of the slider", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let live = MIN_TENTHS; live <= MAX_TENTHS; live++) {
      const chips = tokensTemperatureLoopChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(tokensTemperatureLoopChips(s, undefined).length >= 2);
  }
});

test("chip values follow the temperature and the step", () => {
  assert.equal(tokensTemperatureLoopChips(0, undefined)[0]?.value, "8");
  assert.equal(tokensTemperatureLoopChips(2, 15)[0]?.value, "100%");
  assert.equal(tokensTemperatureLoopChips(2, 15)[1]?.value, "10 / 10");
  assert.equal(tokensTemperatureLoopChips(3, 10)[0]?.value, "61%");
  assert.equal(tokensTemperatureLoopChips(3, 0)[0]?.value, "100%");
  assert.notEqual(tokensTemperatureLoopChips(3, 15)[0]?.value, tokensTemperatureLoopChips(3, 0)[0]?.value);
  assert.equal(tokensTemperatureLoopChips(6, 10).length, 4);
  assert.equal(tokensTemperatureLoopChips(6, 10)[2]?.value, "6 / 6");
  assert.equal(tokensTemperatureLoopChips(6, 10)[3]?.value, "max_tokens");
});
