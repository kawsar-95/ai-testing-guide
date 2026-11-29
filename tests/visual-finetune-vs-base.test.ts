import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-finetune-vs-base.ts";
import { finetuneVsBaseChips } from "../lib/visuals/finetune-vs-base-chips.ts";
import { GAINED, REGRESSED, SCORE, breakEvenWeight, costCentsPer1k, costPenaltyHundredths, delta, dollars, extraCostCents, netHundredths, passed, signed, weightedDeltaHundredths, worthIt } from "../lib/visuals/finetune-vs-base.ts";

test("the page's deltas: target +22, general reasoning -7", () => {
  assert.equal(SCORE.base.target, 72);
  assert.equal(SCORE.tuned.target, 94);
  assert.equal(delta("target"), 22);
  assert.equal(delta("general"), -7);
});

test("regressions and gains explain the general drop", () => {
  assert.equal(passed("tuned") - passed("base"), -7);
  assert.equal(GAINED - REGRESSED, -7);
});

test("cost: example 1,100 vs 1,150 tokens gives $2.20 and $3.22 per 1k queries", () => {
  assert.equal(dollars(costCentsPer1k("base")), "$2.20");
  assert.equal(dollars(costCentsPer1k("tuned")), "$3.22");
  assert.equal(extraCostCents(), 102);
  assert.equal(costPenaltyHundredths(), 408);
});

test("the aha: the same columns give a different verdict as the weight moves", () => {
  assert.equal(weightedDeltaHundredths(0), 2200);
  assert.equal(weightedDeltaHundredths(100), -700);
  assert.equal(worthIt(0), true);
  assert.equal(worthIt(50), true);
  assert.equal(worthIt(80), false);
  assert.equal(worthIt(100), false);
  assert.equal(breakEvenWeight(), 61);
  assert.ok(netHundredths(61) > 0 && netHundredths(62) < 0);
  assert.equal(signed(netHundredths(50)), "+3.4");
});

test("net falls as the weight on general capability rises", () => {
  for (let w = 1; w <= 100; w++) assert.ok(netHundredths(w) < netHundredths(w - 1));
});

test("the DEF has 5 to 8 steps, the right id, short captions", () => {
  assert.equal(DEF.id, "finetune-vs-base");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.match(l.text.bn, /[\u0980-\u09FF]/);
  }
  for (const s of DEF.steps) assert.match(s.title.bn, /[\u0980-\u09FF]/);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 25, 50, 62, 80, 100]) {
      const chips = finetuneVsBaseChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) {
        assert.ok(c.label.en && c.value);
        assert.match(c.label.bn, /[\u0980-\u09FF]/);
      }
    }
  }
});

test("chips follow the slider", () => {
  assert.equal(finetuneVsBaseChips(1, 0)[1]?.value, "+22.0");
  assert.equal(finetuneVsBaseChips(2, 100)[1]?.value, "-7.0");
  assert.equal(finetuneVsBaseChips(6, 50)[0]?.value, "+3.4");
  assert.equal(finetuneVsBaseChips(6, 80)[0]?.value, "-5.3");
  assert.equal(finetuneVsBaseChips(6, undefined)[2]?.value, "50%");
});
