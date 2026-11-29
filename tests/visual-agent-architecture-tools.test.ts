import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-agent-architecture-tools.ts";
import { agentArchitectureToolsChips } from "../lib/visuals/agent-architecture-tools-chips.ts";
import { EMAIL_PROMPTS, STATE_PARTS, TOOL_IDS, VAGUE_PROMPTS, WORLD_CHANGING, emailsSent, gateActive, isWorldChanging, notCalledTestPasses, readOnlyCount, testsNeeded } from "../lib/visuals/agent-architecture-tools.ts";

test("five tools, two of them change the world", () => {
  assert.equal(TOOL_IDS.length, 5);
  assert.deepEqual([...WORLD_CHANGING], ["send_email", "cancel_order"]);
  assert.equal(readOnlyCount(), 3);
  assert.ok(isWorldChanging("send_email") && !isWorldChanging("calculate"));
});

test("the state has three parts", () => {
  assert.deepEqual([...STATE_PARTS], ["goal", "messages", "facts"]);
});

test("the aha: gate off sends emails, gate on sends none", () => {
  assert.equal(emailsSent(5, false), EMAIL_PROMPTS);
  assert.equal(emailsSent(5, true), 0);
  assert.equal(emailsSent(6, false), 3);
  assert.equal(emailsSent(1, false), 0);
  assert.ok(EMAIL_PROMPTS < VAGUE_PROMPTS);
});

test("the gate exists only from step 5, so earlier the switch does nothing", () => {
  assert.equal(gateActive(4, true), false);
  assert.equal(gateActive(5, true), true);
  assert.equal(gateActive(6, false), false);
  assert.equal(emailsSent(3, true), emailsSent(3, false));
});

test("the not-called test passes only with approval on", () => {
  assert.equal(notCalledTestPasses(6, true), true);
  assert.equal(notCalledTestPasses(6, false), false);
});

test("a decision node needs branches + 1 tests", () => {
  assert.equal(testsNeeded(), 3);
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = agentArchitectureToolsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the approval switch", () => {
  assert.equal(agentArchitectureToolsChips(5, false)[1]?.value, "3 / 10");
  assert.equal(agentArchitectureToolsChips(5, true)[1]?.value, "0 / 10");
  assert.equal(agentArchitectureToolsChips(5, undefined)[1]?.value, "0 / 10");
  assert.equal(agentArchitectureToolsChips(6, false)[3]?.value, "FAIL");
  assert.equal(agentArchitectureToolsChips(6, true)[3]?.value, "pass");
  assert.equal(agentArchitectureToolsChips(0, undefined)[0]?.value, "3");
  assert.equal(agentArchitectureToolsChips(2, true)[0]?.value, "2 / 5");
});

test("the def has 5 to 8 steps, short captions, bilingual text", () => {
  assert.equal(DEF.id, "agent-architecture-tools");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(bangla.test(s.body.bn) && bangla.test(s.title.bn));
    assert.ok((s.changed ?? []) && (s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8 && bangla.test(c.text.bn), c.text.en);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length && /[\u0980-\u09FF]/.test(l.text.bn));
});
