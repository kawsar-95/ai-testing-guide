import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-capstone-pipeline.ts";
import { capstonePipelineChips } from "../lib/visuals/capstone-pipeline-chips.ts";
import { AVG7, CALLS, TODAY, candidateCalls, checksDone, clampShare, costAlert, exposureRatio, gatePasses, gateResult, liveOn, SHARE_DEFAULT, tooWide } from "../lib/visuals/capstone-pipeline.ts";

test("the gate fails on Promptfoo exit 100 or a non-zero pytest exit", () => {
  assert.equal(gatePasses(0, 0), true);
  assert.equal(gatePasses(100, 0), false);
  assert.equal(gatePasses(0, 1), false);
});

test("the gate result is pass only after both checks (the aha: the gate passes)", () => {
  assert.equal(checksDone(0), 0);
  assert.equal(checksDone(1), 1);
  assert.equal(checksDone(7), 2);
  assert.equal(gateResult(1), "running");
  assert.equal(gateResult(2), "pass");
  assert.equal(gateResult(7), "pass");
});

test("the cost alert fires when today is above 2 x the 7-day average", () => {
  assert.equal(costAlert(TODAY, AVG7), true);
  assert.equal(costAlert(20, 10), false);
  assert.equal(costAlert(21, 10), true);
});

test("candidate calls = traffic x share: 5% of 1000 is 50, 50% is 500", () => {
  assert.equal(candidateCalls(5), 50);
  assert.equal(candidateCalls(50), 500);
  assert.equal(candidateCalls(0), 0);
  assert.equal(exposureRatio(50, 2), 25);
  assert.equal(clampShare(99), 50);
  assert.equal(clampShare("x"), SHARE_DEFAULT);
  assert.equal(tooWide(10), false);
  assert.equal(tooWide(11), true);
});

test("post-deploy parts switch on in order", () => {
  assert.deepEqual(liveOn(2), { app: false, trace: false, score: false, cost: false, ab: false });
  assert.equal(liveOn(3).app, true);
  assert.equal(liveOn(4).trace, true);
  assert.equal(liveOn(5).score, true);
  assert.equal(liveOn(6).cost, true);
  assert.equal(liveOn(7).ab, true);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "capstone-pipeline");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(((s.changed ?? [])?.length ?? 0) >= 1 && ((s.changed ?? [])?.length ?? 0) <= 2);
    assert.match(s.body.bn, /[\u0980-\u09FF]/);
    assert.match(s.title.bn, /[\u0980-\u09FF]/);
  }
});

test("learn items point at real steps", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 5, 10, 25, 50]) {
      const chips = capstonePipelineChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the slider at the A/B step", () => {
  const at = (v: unknown) => capstonePipelineChips(7, v);
  assert.equal(at(undefined)[2]?.value, "5%");
  assert.equal(at(undefined)[3]?.value, `50 / ${CALLS}`);
  assert.equal(at(50)[3]?.value, `500 / ${CALLS}`);
  assert.equal(at(0)[3]?.value, `0 / ${CALLS}`);
  assert.equal(capstonePipelineChips(0, 5)[0]?.value, "0 / 2");
  assert.equal(capstonePipelineChips(2, 5)[0]?.value, "2 / 2");
});
