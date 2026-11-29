import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-terraform-plan-apply-state.ts";
import { terraformPlanApplyStateChips } from "../lib/visuals/terraform-plan-apply-state-chips.ts";
import {
  PROVIDER_VERSION,
  STEP_COUNT,
  configBlocks,
  noChanges,
  planAtStep,
  planFor,
  planText,
  stateResources,
} from "../lib/visuals/terraform-plan-apply-state.ts";

test("plan = config compared to state: add, no changes, destroy", () => {
  assert.deepEqual(planFor(1, 0), { add: 1, change: 0, destroy: 0 });
  assert.deepEqual(planFor(1, 1), { add: 0, change: 0, destroy: 0 });
  assert.deepEqual(planFor(0, 1), { add: 0, change: 0, destroy: 1 });
  assert.ok(noChanges(planFor(1, 1)));
});

test("the aha: the same plan command gives 1 add, then no changes, then 1 destroy", () => {
  assert.equal(planText(planAtStep(3, false)!), "+1 ~0 -0");
  assert.equal(planText(planAtStep(5, false)!), "+0 ~0 -0");
  assert.equal(planText(planAtStep(5, true)!), "+0 ~0 -1");
});

test("no plan before step 3, and step 4 applies the plan of step 3", () => {
  for (let s = 0; s < 3; s++) assert.equal(planAtStep(s, false), null);
  assert.deepEqual(planAtStep(4, true), planAtStep(3, true));
});

test("config and state counts follow the steps and the switch", () => {
  assert.equal(configBlocks(4, true), 1);
  assert.equal(configBlocks(5, true), 0);
  assert.equal(configBlocks(5, false), 1);
  assert.equal(stateResources(3), 0);
  assert.equal(stateResources(4), 1);
  assert.equal(PROVIDER_VERSION, "2.9.1");
});

test("the chips follow every step and both switch values", () => {
  for (let s = 0; s < STEP_COUNT; s++) {
    for (const live of [undefined, false, true]) {
      const chips = terraformPlanApplyStateChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(terraformPlanApplyStateChips(2, undefined).length, 2);
  assert.equal(terraformPlanApplyStateChips(3, undefined)[2]?.value, "+1 ~0 -0");
  assert.equal(terraformPlanApplyStateChips(5, false)[2]?.value, "+0 ~0 -0");
  assert.equal(terraformPlanApplyStateChips(5, true)[2]?.value, "+0 ~0 -1");
  assert.equal(terraformPlanApplyStateChips(5, true)[0]?.value, "0");
  assert.equal(terraformPlanApplyStateChips(5, true)[1]?.value, "1");
});

test("the def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "terraform-plan-apply-state");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, STEP_COUNT);
});

test("captions are at most 40 words and changes at most 8 words", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
    assert.ok((s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const t of texts) assert.ok(bangla.test(t.bn), t.bn);
});
