import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-multi-agent-qa.ts";
import { multiAgentQaChips } from "../lib/visuals/multi-agent-qa-chips.ts";
import { AGENT_IDS, OUTPUT_FILE, agentsRun, chainStopped, filesWritten, gateAt, needsPerson, openQuestions, statusOf } from "../lib/visuals/multi-agent-qa.ts";

test("four agents in order, three write files, the reviewer writes none", () => {
  assert.deepEqual(AGENT_IDS, ["analyst", "designer", "executor", "reviewer"]);
  assert.deepEqual(AGENT_IDS.map((id) => OUTPUT_FILE[id]), ["analysis.md", "test-cases.md", "test-result.md", null]);
});

test("the aha: a blocked analyst stops every later agent", () => {
  for (let s = 0; s <= 5; s++) {
    assert.equal(agentsRun(s, true), 1);
    assert.equal(filesWritten(s, true), 1);
    assert.equal(gateAt(s, true), null);
  }
  assert.equal(statusOf("analyst", true), "blocked");
  assert.ok(chainStopped(true));
});

test("a clear story runs all four agents and ends with PASS", () => {
  assert.equal(agentsRun(0, false), 1);
  assert.equal(agentsRun(3, false), 4);
  assert.equal(agentsRun(5, false), 4);
  assert.equal(filesWritten(5, false), 3);
  assert.equal(openQuestions(false), 0);
  assert.equal(gateAt(3, false), null);
  assert.equal(gateAt(4, false), "PASS");
  assert.ok(!chainStopped(false));
});

test("a person acts at the last step, or at once when the chain stopped", () => {
  assert.equal(needsPerson(4, false), false);
  assert.equal(needsPerson(5, false), true);
  assert.equal(needsPerson(0, true), true);
});

test("agents run never goes down as the step grows", () => {
  for (const amb of [false, true]) {
    let last = 0;
    for (let s = 0; s <= 5; s++) {
      assert.ok(agentsRun(s, amb) >= last);
      last = agentsRun(s, amb);
    }
  }
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "multi-agent-qa");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed?.length ?? 0) >= 1 && (s.changed?.length ?? 0) <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = multiAgentQaChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the switch", () => {
  assert.equal(multiAgentQaChips(0, undefined)[2]?.value, "0");
  assert.equal(multiAgentQaChips(0, true)[2]?.value, "2");
  assert.equal(multiAgentQaChips(3, false)[0]?.value, "4 / 4");
  assert.equal(multiAgentQaChips(3, true)[0]?.value, "1 / 4");
  assert.equal(multiAgentQaChips(4, false)[3]?.value, "PASS");
  assert.equal(multiAgentQaChips(4, true)[3]?.value, "—");
});
