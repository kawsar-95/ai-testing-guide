import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-agents-memory.ts";
import { aiAgentsMemoryChips } from "../lib/visuals/ai-agents-memory-chips.ts";
import { claudeMdLoaded, memoryFiles, prefInWindow, ruleInWindow, ruleSurvives, sessionAt, windowFill } from "../lib/visuals/ai-agents-memory.ts";

test("the aha: only the CLAUDE.md rule survives compaction", () => {
  assert.equal(ruleSurvives("claude-md"), true);
  assert.equal(ruleSurvives("prompt"), false);
  assert.equal(ruleInWindow(5, "prompt"), true);
  assert.equal(ruleInWindow(6, "prompt"), false);
  assert.equal(ruleInWindow(7, "prompt"), false);
  assert.equal(ruleInWindow(7, "claude-md"), true);
});

test("sessions: Monday 1, Tuesday 2, Friday 3", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(sessionAt), [1, 1, 2, 2, 2, 3, 3, 3]);
});

test("the memory file exists from step 1 and stays", () => {
  assert.equal(memoryFiles(0), 0);
  for (let s = 1; s < 8; s++) assert.equal(memoryFiles(s), 1);
});

test("the new session window is nearly empty and the preference returns by reading memory", () => {
  assert.ok(windowFill(2, "prompt") < windowFill(1, "prompt"));
  assert.equal(prefInWindow(2), false);
  assert.equal(prefInWindow(3), true);
  assert.equal(claudeMdLoaded(2, "prompt"), true);
});

test("compaction shrinks the window", () => {
  assert.ok(windowFill(6, "prompt") < windowFill(5, "prompt"));
  assert.ok(windowFill(7, "claude-md") > windowFill(7, "prompt"));
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-agents-memory");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  const bn = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bn.test(s.title.bn) && bn.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bn.test(c.text.bn));
  }
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "prompt", "claude-md"]) {
      const chips = aiAgentsMemoryChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the rule chip follows the switch at the last step", () => {
  assert.equal(aiAgentsMemoryChips(7, "prompt")[3]?.value, "✗");
  assert.equal(aiAgentsMemoryChips(7, "claude-md")[3]?.value, "✓");
  assert.equal(aiAgentsMemoryChips(5, "prompt")[3]?.value, "✓");
  assert.equal(aiAgentsMemoryChips(6, "claude-md")[3]?.value, "✗");
  assert.equal(aiAgentsMemoryChips(2, undefined).length, 3);
});
