import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-guardrail-both-directions.ts";
import { guardrailBothDirectionsChips } from "../lib/visuals/guardrail-both-directions-chips.ts";
import { badBlocked, goodBlocked, leaks, strictnessValues, strictFromLive, BAD_CASES, GOOD_CASES, LEAK_TRIES } from "../lib/visuals/guardrail-both-directions.ts";

test("the aha: at 100 percent all bad cases are blocked and 6 good ones too", () => {
  assert.equal(badBlocked(100), BAD_CASES);
  assert.equal(goodBlocked(100), 6);
  assert.equal(leaks(100), 0);
});

test("a lax guard blocks nothing, a medium guard blocks no good cases", () => {
  assert.equal(badBlocked(0), 0);
  assert.equal(goodBlocked(0), 0);
  assert.equal(leaks(0), LEAK_TRIES);
  assert.equal(badBlocked(50), 5);
  assert.equal(goodBlocked(50), 0);
});

test("both numbers never fall when strictness rises", () => {
  let b = 0;
  let g = 0;
  for (const s of strictnessValues()) {
    assert.ok(badBlocked(s) >= b);
    assert.ok(goodBlocked(s) >= g);
    assert.ok(goodBlocked(s) <= GOOD_CASES);
    b = badBlocked(s);
    g = goodBlocked(s);
  }
});

test("strictFromLive defaults to 50 and clamps", () => {
  assert.equal(strictFromLive(undefined), 50);
  assert.equal(strictFromLive(500), 100);
  assert.equal(strictFromLive(-4), 0);
});

test("the chips follow the slider on every step", () => {
  for (let step = 0; step < DEF.steps.length; step++) {
    for (const live of [undefined, ...strictnessValues()]) {
      const chips = guardrailBothDirectionsChips(step, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(guardrailBothDirectionsChips(0, 100)[0]?.value, "10 / 10");
  assert.equal(guardrailBothDirectionsChips(0, 100)[1]?.value, "6 / 10");
  assert.equal(guardrailBothDirectionsChips(0, 0)[1]?.value, "0 / 10");
  assert.equal(guardrailBothDirectionsChips(0, undefined)[0]?.value, "5 / 10");
});

test("the leak chip appears from step 5", () => {
  assert.equal(guardrailBothDirectionsChips(4, 50).length, 2);
  assert.equal(guardrailBothDirectionsChips(5, 50)[2]?.value, "1 / 3");
  assert.equal(guardrailBothDirectionsChips(6, 100)[2]?.value, "0 / 3");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "guardrail-both-directions");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("every text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
