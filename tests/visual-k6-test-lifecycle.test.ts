import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-test-lifecycle.ts";
import { k6TestLifecycleChips } from "../lib/visuals/k6-test-lifecycle-chips.ts";
import { DEFAULT_VUS, ITERATIONS_PER_VU, MAX_VUS, MIN_VUS, SETUP_TIMEOUT_S, clampVus, dataCopies, initRuns, sceneFor, totalIterations } from "../lib/visuals/k6-test-lifecycle.ts";

test("the aha: init runs once for each VU, setup and teardown once", () => {
  for (let v = MIN_VUS; v <= MAX_VUS; v++) {
    const end = sceneFor(5, v);
    assert.equal(end.init, v);
    assert.equal(end.setup, 1);
    assert.equal(end.teardown, 1);
  }
});

test("data is copied to each VU and once to teardown", () => {
  assert.equal(dataCopies(3), 4);
  assert.equal(dataCopies(MAX_VUS), MAX_VUS + 1);
  assert.equal(sceneFor(2, 3).copies, 4);
  assert.equal(sceneFor(1, 3).copies, 0);
});

test("VU code runs once for each iteration (example numbers)", () => {
  assert.equal(ITERATIONS_PER_VU, 3);
  assert.equal(totalIterations(DEFAULT_VUS), 9);
  assert.equal(sceneFor(3, 4).iterations, 12);
  assert.equal(sceneFor(2, 4).iterations, 0);
});

test("if setup throws, teardown is skipped; the timeout is 60 s and no VU starts", () => {
  const threw = sceneFor(6, 3);
  assert.equal(threw.setupThrew, true);
  assert.equal(threw.teardown, 0);
  assert.equal(SETUP_TIMEOUT_S, 60);
  const late = sceneFor(7, 3);
  assert.equal(late.timedOut, true);
  assert.equal(late.iterations, 0);
});

test("the VU count is clamped to 1..10", () => {
  assert.equal(clampVus(0), 1);
  assert.equal(clampVus(99), 10);
  assert.equal(clampVus(undefined), DEFAULT_VUS);
  assert.equal(initRuns(7), 7);
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "k6-test-lifecycle");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every Bangla text has Bangla letters", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bn = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bn.test(t.bn), t.en);
});

test("the chips exist for every step and every number of VUs", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: MAX_VUS }, (_, i) => i + 1)]) {
      const chips = k6TestLifecycleChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(k6TestLifecycleChips(0, undefined)[0]?.value, "3");
  assert.equal(k6TestLifecycleChips(0, 8)[0]?.value, "8");
  assert.equal(k6TestLifecycleChips(5, 8)[1]?.value, "1 / 1");
  assert.equal(k6TestLifecycleChips(5, 8)[2]?.value, "9");
  assert.equal(k6TestLifecycleChips(5, 8)[3]?.value, "24");
  assert.equal(k6TestLifecycleChips(6, 8)[1]?.value, "1 / 0");
  assert.equal(k6TestLifecycleChips(7, 8)[1]?.value, "60 s");
  assert.equal(k6TestLifecycleChips(7, 8)[2]?.value, "0");
});
