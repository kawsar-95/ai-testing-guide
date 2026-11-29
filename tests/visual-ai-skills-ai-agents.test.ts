import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-skills-ai-agents.ts";
import { aiSkillsAiAgentsChips } from "../lib/visuals/ai-skills-ai-agents-chips.ts";
import { CAP_MAX, CAP_MIN, TASK_TOOL_CALLS, TASK_TURNS, answered, capFrom, halted, slotKind, spendLabel, toolCallsDone, turnsUsed } from "../lib/visuals/ai-skills-ai-agents.ts";

test("the aha: 4 tool calls need 5 turns, because the text-only answer is one more turn", () => {
  assert.equal(TASK_TOOL_CALLS, 4);
  assert.equal(TASK_TURNS, 5);
  assert.equal(turnsUsed(5, 10), 5);
  assert.equal(toolCallsDone(5, 10), 4);
  assert.ok(answered(5, 10));
});

test("a cap of 4 halts the loop before the answer; a cap of 5 lets it finish", () => {
  assert.ok(halted(5, 4));
  assert.ok(!answered(5, 4));
  assert.equal(turnsUsed(5, 4), 4);
  assert.ok(!halted(5, 5));
  assert.ok(answered(5, 5));
});

test("turns grow with the step and never pass the cap", () => {
  for (let cap = CAP_MIN; cap <= CAP_MAX; cap++) {
    let last = 0;
    for (let s = 0; s < 8; s++) {
      const t = turnsUsed(s, cap);
      assert.ok(t >= last && t <= cap);
      last = t;
    }
  }
  assert.equal(turnsUsed(0, 10), 0);
  assert.equal(turnsUsed(1, 10), 1);
});

test("slots: tool turns, then one final text turn, then empty", () => {
  assert.equal(slotKind(1, 4, 10), "tool");
  assert.equal(slotKind(5, 4, 10), "empty");
  assert.equal(slotKind(5, 5, 10), "final");
  assert.equal(slotKind(5, 5, 4), "empty");
});

test("spend is example 2 cents a turn", () => {
  assert.equal(spendLabel(5, 10), "$0.10");
  assert.equal(spendLabel(5, 4), "$0.08");
  assert.equal(spendLabel(0, 10), "$0.00");
});

test("capFrom keeps the slider in range and defaults to 10", () => {
  assert.equal(capFrom(undefined), 10);
  assert.equal(capFrom(0), 1);
  assert.equal(capFrom(99), 10);
  assert.equal(capFrom(4), 4);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let cap = CAP_MIN; cap <= CAP_MAX; cap++) {
      const chips = aiSkillsAiAgentsChips(s, cap);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(aiSkillsAiAgentsChips(s, undefined).length >= 2);
  }
});

test("chip values follow the cap", () => {
  assert.equal(aiSkillsAiAgentsChips(5, 10)[0]?.value, "5 / 10");
  assert.equal(aiSkillsAiAgentsChips(5, 4)[0]?.value, "4 / 4");
  assert.equal(aiSkillsAiAgentsChips(5, undefined)[0]?.value, "5 / 10");
  assert.equal(aiSkillsAiAgentsChips(5, 10)[1]?.value, "4");
  assert.equal(aiSkillsAiAgentsChips(5, 10)[2]?.value, "$0.10");
});

test("the def has 5 to 8 steps, the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "ai-skills-ai-agents");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    const n = (s.changed ?? []).length;
    assert.ok(n >= 1 && n <= 2);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});
