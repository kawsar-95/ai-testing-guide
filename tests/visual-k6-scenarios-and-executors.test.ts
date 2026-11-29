import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-scenarios-and-executors.ts";
import { k6ScenariosAndExecutorsChips } from "../lib/visuals/k6-scenarios-and-executors-chips.ts";
import {
  POOL_NORMAL,
  POOL_SMALL,
  SCENARIOS,
  TOTAL_VUS,
  T_MAX,
  T_MIN,
  T_STEP,
  closedPerMin,
  defaultT,
  droppedPerMin,
  gaugePx,
  litLanes,
  openStartedPerMin,
  poolFor,
  snapT,
  vusBusy,
  vusNeeded,
} from "../lib/visuals/k6-scenarios-and-executors.ts";

test("the page's numbers: 1 VU with a 6 s request gives 10 a minute, 1 arrival a second gives 60", () => {
  assert.equal(closedPerMin(6), 10);
  assert.equal(openStartedPerMin(6, POOL_NORMAL), 60);
  assert.equal(closedPerMin(1), 60);
});

test("the aha: a slow server lowers the closed load but not the open load", () => {
  assert.ok(closedPerMin(6) < closedPerMin(1));
  assert.equal(openStartedPerMin(6, POOL_NORMAL), openStartedPerMin(1, POOL_NORMAL));
  assert.equal(vusNeeded(6), 6);
  assert.equal(vusBusy(6, POOL_NORMAL), 6);
});

test("the traffic mix is the page's 50 / 20 / 10 / 10 / 10", () => {
  assert.deepEqual(SCENARIOS.map((s) => s.vus), [50, 20, 10, 10, 10]);
  assert.equal(TOTAL_VUS, 100);
});

test("a small pool drops iterations, a normal pool does not", () => {
  assert.equal(poolFor(5), POOL_NORMAL);
  assert.equal(poolFor(6), POOL_SMALL);
  assert.equal(droppedPerMin(6, POOL_NORMAL), 0);
  assert.equal(openStartedPerMin(6, POOL_SMALL), 40);
  assert.equal(droppedPerMin(6, POOL_SMALL), 20);
  assert.equal(droppedPerMin(1, POOL_SMALL), 0);
});

test("the slider range is safe and the default follows the step", () => {
  assert.equal(snapT(100), T_MAX);
  assert.equal(snapT(-1), T_MIN);
  assert.equal(snapT(Number.NaN), 1);
  assert.equal(defaultT(2), 1);
  assert.equal(defaultT(3), 6);
  assert.deepEqual(litLanes(4), { closed: false, open: true });
  assert.ok(gaugePx(300) <= 150 && gaugePx(10) > 0);
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let t = T_MIN; t <= T_MAX + 0.001; t += T_STEP) {
      for (const live of [undefined, snapT(t)]) {
        const chips = k6ScenariosAndExecutorsChips(s, live);
        assert.ok(chips.length >= 2 && chips.length <= 4);
        for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
      }
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(k6ScenariosAndExecutorsChips(3, undefined)[1]?.value, "10 / min");
  assert.equal(k6ScenariosAndExecutorsChips(3, undefined)[2]?.value, "60 / min");
  assert.equal(k6ScenariosAndExecutorsChips(3, 2)[1]?.value, "30 / min");
  assert.equal(k6ScenariosAndExecutorsChips(3, 2)[2]?.value, "60 / min");
  assert.equal(k6ScenariosAndExecutorsChips(4, 6)[2]?.value, "6 / 20");
  const last = k6ScenariosAndExecutorsChips(6, 6);
  assert.equal(last[2]?.value, "4 / 4");
  assert.equal(last[3]?.value, "20 / min");
  assert.equal(k6ScenariosAndExecutorsChips(0, undefined)[1]?.value, "100");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-scenarios-and-executors");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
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
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
});
