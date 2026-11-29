import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-model-routing.ts";
import { aiModelRoutingChips } from "../lib/visuals/ai-model-routing-chips.ts";
import { HAIKU_MICRO, OPUS_MICRO, OPUS_ONLY_PER_SOLVED, QUESTIONS_PER_DAY, allCheapPerSolved, clampShare, sceneFor, usd4 } from "../lib/visuals/ai-model-routing.ts";

test("the page's prices and volume give per-question costs", () => {
  assert.equal(QUESTIONS_PER_DAY, 50000);
  assert.equal(OPUS_MICRO, 10000);
  assert.equal(HAIKU_MICRO, 250);
  assert.equal(usd4(OPUS_ONLY_PER_SOLVED), "$0.0100");
});

test("everything to Opus costs $500 a day", () => {
  assert.equal(sceneFor(0, 80).dayUsd, 500);
  assert.equal(sceneFor(1, 80).dayUsd, 500);
});

test("routing 80 % to Haiku falls to $110 without retries and $150 with the cascade", () => {
  assert.equal(sceneFor(3, 80).dayUsd, 110);
  assert.equal(sceneFor(4, 80).dayUsd, 150);
  assert.ok(sceneFor(4, 80).dayUsd < sceneFor(0, 80).dayUsd);
});

test("without the check, bad cheap answers lower the solved count; the cascade restores it", () => {
  assert.equal(sceneFor(3, 80).solved, 46000);
  assert.equal(sceneFor(4, 80).solved, 50000);
  assert.equal(sceneFor(3, 0).solved, 50000);
});

test("cost per solved question: routing wins on easy cases, the win shrinks on hard cases", () => {
  const easy = sceneFor(5, 100).perSolvedMicro;
  const hardCase = sceneFor(6, 100).perSolvedMicro;
  assert.equal(easy, allCheapPerSolved(10));
  assert.equal(hardCase, allCheapPerSolved(40));
  assert.ok(easy < hardCase && hardCase < OPUS_ONLY_PER_SOLVED);
});

test("cost rises with the share of Opus work (share falls)", () => {
  let last = Infinity;
  for (let p = 0; p <= 100; p += 10) {
    const c = sceneFor(4, p).dayUsd;
    assert.ok(c <= last);
    last = c;
  }
  assert.equal(clampShare(undefined), 80);
  assert.equal(clampShare(250), 100);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 50, 80, 100]) {
      const chips = aiModelRoutingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(aiModelRoutingChips(0, 80)[0]?.value, "$500");
  assert.equal(aiModelRoutingChips(4, 80)[0]?.value, "$150");
  assert.equal(aiModelRoutingChips(4, 0)[0]?.value, "$500");
  assert.equal(aiModelRoutingChips(4, 80)[2]?.value, "$0.0030");
});

test("the def has 5 to 8 steps, the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "ai-model-routing");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(((s.changed ?? [])?.length ?? 0) >= 1 && ((s.changed ?? [])?.length ?? 0) <= 2);
    assert.match(s.body.bn, /[\u0980-\u09FF]/);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
