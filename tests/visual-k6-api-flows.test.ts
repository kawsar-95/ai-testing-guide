import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-api-flows.ts";
import { k6ApiFlowsChips } from "../lib/visuals/k6-api-flows-chips.ts";
import {
  CHECKS_TOTAL,
  ITERATIONS,
  LOG_LINES,
  MODES,
  VUS,
  callCount,
  checksPassed,
  defaultMode,
  iterationsShown,
  loginCount,
  loginIterations,
  loginSharePercent,
  modeFor,
  requestCount,
} from "../lib/visuals/k6-api-flows.ts";

test("the aha: 6 logins in every iteration, 2 per VU, 1 in setup()", () => {
  assert.equal(VUS, 2);
  assert.equal(ITERATIONS, 6);
  assert.equal(loginCount("each"), 6);
  assert.equal(loginCount("perVU"), 2);
  assert.equal(loginCount("setup"), 1);
});

test("requests are logins plus one call for each iteration", () => {
  assert.equal(callCount(), 6);
  assert.equal(requestCount("each"), 12);
  assert.equal(requestCount("perVU"), 8);
  assert.equal(requestCount("setup"), 7);
  assert.equal(loginSharePercent("each"), 50);
  assert.equal(loginSharePercent("perVU"), 25);
  assert.equal(loginSharePercent("setup"), 14);
});

test("the timeline marks the iterations that log in", () => {
  assert.deepEqual(loginIterations("each"), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(loginIterations("perVU"), [1, 2]);
  assert.deepEqual(loginIterations("setup"), []);
  for (const m of MODES) assert.ok(loginIterations(m).length <= loginCount(m));
  assert.equal(LOG_LINES, ITERATIONS);
});

test("the way follows the button, else the step", () => {
  assert.equal(defaultMode(0), "each");
  assert.equal(defaultMode(5), "setup");
  assert.equal(defaultMode(6), "perVU");
  assert.equal(modeFor(5, undefined), "setup");
  assert.equal(modeFor(5, "perVU"), "perVU");
  assert.equal(modeFor(2, "nonsense"), "each");
});

test("checks and the timeline grow with the step", () => {
  assert.equal(CHECKS_TOTAL, 4);
  assert.equal(checksPassed(0), 0);
  assert.equal(checksPassed(1), 2);
  assert.equal(checksPassed(4), 4);
  assert.equal(iterationsShown(3), 0);
  assert.equal(iterationsShown(4), 1);
  assert.equal(iterationsShown(7), ITERATIONS);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-api-flows");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    assert.ok((s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "each", "setup", "perVU"]) {
      const chips = k6ApiFlowsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips show the login cost of the chosen way", () => {
  assert.equal(k6ApiFlowsChips(5, "each")[0]?.value, "6");
  assert.equal(k6ApiFlowsChips(5, "perVU")[0]?.value, "2");
  assert.equal(k6ApiFlowsChips(5, "setup")[0]?.value, "1");
  assert.equal(k6ApiFlowsChips(5, undefined)[0]?.value, "1");
  assert.equal(k6ApiFlowsChips(6, undefined)[0]?.value, "2");
  assert.equal(k6ApiFlowsChips(6, "each")[1]?.value, "12");
  assert.equal(k6ApiFlowsChips(6, "setup")[2]?.value, "14 %");
  assert.equal(k6ApiFlowsChips(4, undefined)[2]?.value, "4 / 4");
});
