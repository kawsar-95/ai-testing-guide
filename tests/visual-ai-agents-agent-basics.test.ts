import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-agents-agent-basics.ts";
import { aiAgentsAgentBasicsChips } from "../lib/visuals/ai-agents-agent-basics-chips.ts";
import { WORKFLOW_FIXED, WORKFLOW_STEPS, decisions, decisionsSoFar, roundsFor, toolCalls, toolCallsSoFar, view, workflowDone } from "../lib/visuals/ai-agents-agent-basics.ts";

test("the workflow has 3 fixed steps and never more", () => {
  assert.equal(WORKFLOW_FIXED, 3);
  assert.deepEqual(WORKFLOW_STEPS.map((s) => s.en), ["run tests", "send log", "print answer"]);
  for (let s = 0; s < 8; s++) assert.ok(workflowDone(s) <= 3);
});

test("the aha: the agent takes 4 tool calls and 5 decisions, the retry example 7 and 8", () => {
  assert.deepEqual(roundsFor(false).map((r) => r.tool), ["Bash", "Read", "Edit", "Bash"]);
  assert.equal(toolCalls(false), 4);
  assert.equal(decisions(false), 5);
  assert.equal(toolCalls(true), 7);
  assert.equal(decisions(true), 8);
  assert.ok(toolCalls(true) > WORKFLOW_FIXED && toolCalls(false) > WORKFLOW_FIXED);
});

test("the agent ends with no tool call and the results shape the next step", () => {
  assert.equal(view(5, false).final, true);
  assert.equal(view(4, false).next?.en, "report");
  assert.equal(view(4, true).next?.en, "read another file");
  assert.equal(view(4, true).round?.pass, false);
});

test("Esc cancels the third call", () => {
  const v = view(6, false);
  assert.equal(v.stopped, true);
  assert.equal(v.completed, 2);
  assert.equal(v.round?.tool, "Edit");
  assert.equal(decisionsSoFar(6, false), 3);
});

test("counts grow and end at the totals", () => {
  for (const retry of [false, true]) {
    assert.equal(toolCallsSoFar(5, retry), toolCalls(retry));
    assert.equal(decisionsSoFar(5, retry), decisions(retry));
    assert.equal(toolCallsSoFar(0, retry), 0);
  }
});

test("the chips follow the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = aiAgentsAgentBasicsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(aiAgentsAgentBasicsChips(5, false)[0]?.value, "3 / 3");
  assert.equal(aiAgentsAgentBasicsChips(5, false)[1]?.value, "4");
  assert.equal(aiAgentsAgentBasicsChips(5, true)[1]?.value, "7");
  assert.equal(aiAgentsAgentBasicsChips(5, true)[2]?.value, "8");
});

test("max_turns shows no limit on the last step", () => {
  assert.equal(aiAgentsAgentBasicsChips(7, undefined).at(-1)?.value, "∞");
  assert.equal(aiAgentsAgentBasicsChips(6, undefined).length, 3);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-agents-agent-basics");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(/[\u0980-\u09FF]/.test(s.body.bn));
    assert.ok((s.changed?.length ?? 0) >= 1 && (s.changed?.length ?? 0) <= 2);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn?.length ?? 0) >= 3 && (DEF.learn?.length ?? 0) <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
