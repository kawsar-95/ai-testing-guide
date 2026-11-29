import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-infrastructure.ts";
import { aiInfrastructureChips } from "../lib/visuals/ai-infrastructure-chips.ts";
import { BASE_PODS, LIMIT, MAX_MULT, PER_POD, clampMult, errors429For, sceneFor } from "../lib/visuals/ai-infrastructure.ts";

test("Pods go from 3 to 12 with the traffic multiplier", () => {
  assert.equal(sceneFor(4, 1).pods, 3);
  assert.equal(sceneFor(4, MAX_MULT).pods, 12);
});

test("the aha: the Pods grow but the limit stays, so 429 = requests - limit", () => {
  assert.equal(LIMIT, 500);
  assert.equal(sceneFor(5, 2).pods, 6);
  assert.equal(sceneFor(5, 2).sending, 600);
  assert.equal(sceneFor(5, 2).errors429, 100);
  assert.equal(errors429For(12), 700);
  assert.equal(errors429For(3), 0);
  assert.equal(sceneFor(5, 2).accepted, LIMIT);
});

test("a new Pod waits for its probe: requests do not grow before step 4", () => {
  for (let step = 0; step <= 3; step++) assert.equal(sceneFor(step, 4).sending, BASE_PODS * PER_POD);
  assert.equal(sceneFor(2, 4).pods, 12);
  assert.equal(sceneFor(2, 4).ready, 3);
  assert.equal(sceneFor(4, 4).ready, 12);
});

test("the queue turns 429 errors into waiting requests", () => {
  const s = sceneFor(6, 3);
  assert.equal(s.errors429, 0);
  assert.equal(s.queued, 400);
  assert.equal(sceneFor(7, 3).accepted, LIMIT);
});

test("clampMult keeps the slider value in 1 to 4 and defaults to 2", () => {
  assert.equal(clampMult(undefined), 2);
  assert.equal(clampMult(0), 1);
  assert.equal(clampMult(9), 4);
  assert.equal(clampMult(3), 3);
});

test("the DEF has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "ai-infrastructure");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const st of DEF.steps) {
    assert.ok(st.body.en.split(/\s+/).length <= 40);
    assert.ok(st.body.bn.length > 0 && /[\u0980-\u09FF]/.test(st.body.bn));
    assert.ok((st.changed ?? []).length >= 1 && (st.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every slider value", () => {
  for (let step = 0; step < DEF.steps.length; step++) {
    for (const live of [undefined, 1, 2, 3, 4]) {
      const chips = aiInfrastructureChips(step, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the slider", () => {
  const c = aiInfrastructureChips(5, 4);
  assert.equal(c[0]?.value, "12");
  assert.equal(c[1]?.value, "1200 / min");
  assert.equal(c[2]?.value, "500 / min");
  assert.equal(c[3]?.value, "700");
  assert.equal(aiInfrastructureChips(5, 1)[3]?.value, "0");
  assert.equal(aiInfrastructureChips(6, 4)[3]?.value, "700");
  assert.equal(aiInfrastructureChips(0, 4)[0]?.value, "3");
});
