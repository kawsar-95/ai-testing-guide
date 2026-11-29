import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-engineering-ai-agents.ts";
import { aiEngineeringAiAgentsChips } from "../lib/visuals/ai-engineering-ai-agents-chips.ts";
import { LAST_STEP, MAX_MESSAGES, MAX_TURNS, messagesForTurns, rolesFor, sceneFor } from "../lib/visuals/ai-engineering-ai-agents.ts";

test("messages = 1 + 2 x turns, and the cap is the page's 15 steps", () => {
  assert.equal(MAX_TURNS, 15);
  assert.equal(messagesForTurns(0), 1);
  assert.equal(messagesForTurns(1), 3);
  assert.equal(MAX_MESSAGES, 31);
});

test("a doable task ends at end_turn after one round trip with 4 messages", () => {
  const s = sceneFor(LAST_STEP, true);
  assert.equal(s.turns, 1);
  assert.equal(s.messages, 4);
  assert.equal(s.stopReason, "end_turn");
  assert.equal(s.ended, "answer");
});

test("the aha: a task that cannot be done loops to the cap", () => {
  const s = sceneFor(LAST_STEP, false);
  assert.equal(s.turns, MAX_TURNS);
  assert.equal(s.messages, 31);
  assert.equal(s.ended, "cap");
  assert.equal(s.stopReason, "tool_use");
});

test("the two cases agree until the model reads the result", () => {
  for (let s = 0; s <= 3; s++) assert.deepEqual(sceneFor(s, true), sceneFor(s, false));
  assert.equal(sceneFor(4, true).stopReason, "end_turn");
  assert.equal(sceneFor(4, false).stopReason, "tool_use");
});

test("the history never shrinks as the steps go on", () => {
  for (const doable of [true, false]) {
    let last = 0;
    for (let s = 0; s <= LAST_STEP; s++) {
      const m = sceneFor(s, doable).messages;
      assert.ok(m >= last && m <= MAX_MESSAGES);
      last = m;
    }
  }
});

test("roles: the task, then tool_use and tool_result in turn, and end_turn last", () => {
  assert.deepEqual(rolesFor(3, false), ["user", "tool_use", "tool_result"]);
  assert.deepEqual(rolesFor(4, true), ["user", "tool_use", "tool_result", "end_turn"]);
  assert.equal(rolesFor(31, false).length, 31);
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-engineering-ai-agents");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, LAST_STEP + 1);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed?.length ?? 0) >= 1 && (s.changed?.length ?? 0) <= 2);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips exist on every step and follow the switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = aiEngineeringAiAgentsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(aiEngineeringAiAgentsChips(5, true)[0]?.value, "1 / 15");
  assert.equal(aiEngineeringAiAgentsChips(5, true)[1]?.value, "4");
  assert.equal(aiEngineeringAiAgentsChips(5, false)[0]?.value, "15 / 15");
  assert.equal(aiEngineeringAiAgentsChips(5, false)[1]?.value, "31");
  assert.equal(aiEngineeringAiAgentsChips(5, undefined)[2]?.value, "end_turn");
});
