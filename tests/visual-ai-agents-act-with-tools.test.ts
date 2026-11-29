import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-agents-act-with-tools.ts";
import { aiAgentsActWithToolsChips } from "../lib/visuals/ai-agents-act-with-tools-chips.ts";
import { callsAt, errorsAt, flowAt, missingAt, resultsNeeded, resultsSent, runMs, slotsAt, statusAt } from "../lib/visuals/ai-agents-act-with-tools.ts";

test("one tool_result is needed for each tool_use at every step", () => {
  for (let s = 0; s < 8; s++) {
    assert.equal(resultsNeeded(s), callsAt(s).length);
    assert.equal(slotsAt(s).length, callsAt(s).length);
  }
  assert.equal(callsAt(1).length, 1);
  assert.equal(callsAt(4).length, 2);
});

test("a failed tool comes back as a result: 2 calls, 1 error, 2 results sent", () => {
  assert.equal(errorsAt(6), 1);
  assert.equal(resultsSent(6), 2);
  assert.deepEqual(slotsAt(6), ["error", "ok"]);
});

test("the break step: 1 of 2 results sent, 1 missing", () => {
  assert.equal(resultsSent(7), 1);
  assert.equal(missingAt(7), 1);
  assert.equal(resultsNeeded(7), 2);
  assert.equal(statusAt("get_ci_log", 7, true), "unsent");
});

test("read-only tools run together, tools that change things run in order", () => {
  assert.ok(runMs(true) < runMs(false));
  assert.equal(runMs(true), 400);
  assert.equal(runMs(false), 700);
  assert.equal(flowAt(5, true).tools.query_bugs, "run");
  assert.equal(flowAt(5, false).tools.query_bugs, "wait");
  assert.equal(statusAt("query_bugs", 5, false), "waiting");
});

test("the tool list goes to the model at step 0, the call comes back at step 1", () => {
  assert.equal(flowAt(0, true).harnessToModel, "tools");
  assert.equal(flowAt(1, true).modelToHarness, true);
  assert.equal(flowAt(2, true).tools.get_ci_log, "run");
  assert.equal(flowAt(3, true).harnessToModel, "results");
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = aiAgentsActWithToolsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the run time chip follows the switch", () => {
  assert.equal(aiAgentsActWithToolsChips(5, true)[2]?.value, "400 ms");
  assert.equal(aiAgentsActWithToolsChips(5, false)[2]?.value, "700 ms");
  assert.equal(aiAgentsActWithToolsChips(5, undefined)[2]?.value, "400 ms");
  assert.equal(aiAgentsActWithToolsChips(0, true).length, 2);
  assert.equal(aiAgentsActWithToolsChips(7, true)[1]?.value, "1 / 2");
  assert.equal(aiAgentsActWithToolsChips(6, true)[3]?.value, "1 / 2");
});

test("the def has 5 to 8 steps, the right id, short captions", () => {
  assert.equal(DEF.id, "ai-agents-act-with-tools");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
});
