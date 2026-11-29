import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-capstone-test-suite-layers.ts";
import { capstoneTestSuiteLayersChips } from "../lib/visuals/capstone-test-suite-layers-chips.ts";
import { COVERS, GISKARD_PROBES, LAYER_COUNT, RAGAS_CASES, SUITES, activeSuites, coveredCount, stateBugCaught, uncoveredCount } from "../lib/visuals/capstone-test-suite-layers.ts";

test("five suites cover five distinct layers", () => {
  assert.equal(SUITES.length, 5);
  assert.equal(new Set(Object.values(COVERS)).size, LAYER_COUNT);
  assert.equal(COVERS.multiturn, "graph");
});

test("steps add one suite each up to step 5, all five covered", () => {
  for (let s = 0; s <= 5; s++) assert.equal(coveredCount(s, []), s);
  assert.equal(uncoveredCount(0, []), 5);
  assert.equal(uncoveredCount(5, []), 0);
});

test("the aha: dropping multi-turn leaves the state bug with no test", () => {
  assert.equal(stateBugCaught(5, []), true);
  assert.equal(stateBugCaught(6, []), false);
  assert.equal(coveredCount(6, []), 4);
  assert.equal(uncoveredCount(6, []), 1);
});

test("flipping a suite reverses its state", () => {
  assert.equal(stateBugCaught(6, ["multiturn"]), true);
  assert.equal(stateBugCaught(5, ["multiturn"]), false);
  assert.deepEqual(activeSuites(0, ["ragas"]), ["ragas"]);
});

test("page numbers: Ragas 50+ cases, Giskard 40+ probes", () => {
  assert.equal(RAGAS_CASES, 50);
  assert.equal(GISKARD_PROBES, 40);
});

test("chips exist for every step and every live value", () => {
  const lives: unknown[] = [undefined, [], ["multiturn"], ["ragas", "giskard"], [...SUITES]];
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of lives) {
      const chips = capstoneTestSuiteLayersChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the live toggles", () => {
  assert.equal(capstoneTestSuiteLayersChips(0, undefined)[0]?.value, "0 / 5");
  assert.equal(capstoneTestSuiteLayersChips(5, []).length, 4);
  assert.equal(capstoneTestSuiteLayersChips(6, [])[0]?.value, "4 / 5");
  assert.equal(capstoneTestSuiteLayersChips(6, [])[1]?.value, "1");
  assert.equal(capstoneTestSuiteLayersChips(6, ["multiturn"])[0]?.value, "5 / 5");
  assert.equal(capstoneTestSuiteLayersChips(1, [])[2]?.value, "50+");
});

test("the def has 5 to 8 steps, the right id, short captions", () => {
  assert.equal(DEF.id, "capstone-test-suite-layers");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) assert.ok(s.body.en.split(/\s+/).length <= 40);
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
