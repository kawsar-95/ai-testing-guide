import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-agents-llm-decides.ts";
import { aiAgentsLlmDecidesChips } from "../lib/visuals/ai-agents-llm-decides-chips.ts";
import { CHOICE_BY_STEP, FAILED_RUNS, STOP_BY_STEP, STOP_REASONS, TOTAL_RUNS, clampRuns, gives400, passPercent, passes, stopReasonAt, toolChoiceAt } from "../lib/visuals/ai-agents-llm-decides.ts";

test("the page's four stop reasons and 50 runs", () => {
  assert.deepEqual(STOP_REASONS, ["tool_use", "end_turn", "max_tokens", "refusal"]);
  assert.equal(TOTAL_RUNS, 50);
});

test("the aha: 1 run looks perfect, 50 runs show 46 / 50", () => {
  assert.equal(passes(1), 1);
  assert.equal(passPercent(1), 100);
  assert.equal(passes(50), 46);
  assert.equal(passPercent(50), 92);
  assert.equal(FAILED_RUNS.length, 4);
});

test("passes never fall below 0 or above the runs, and never shrink faster than runs grow", () => {
  let last = 0;
  for (let n = 1; n <= 50; n++) {
    const p = passes(n);
    assert.ok(p <= n && p >= last);
    last = p;
  }
});

test("clampRuns keeps the slider value from 1 to 50", () => {
  assert.equal(clampRuns(0), 1);
  assert.equal(clampRuns(99), 50);
  assert.equal(clampRuns(undefined), 50);
  assert.equal(clampRuns(12.4), 12);
});

test("stop reason and tool_choice per step follow the page", () => {
  assert.equal(stopReasonAt(1), "tool_use");
  assert.equal(stopReasonAt(2), "end_turn");
  assert.equal(stopReasonAt(7), null);
  assert.equal(toolChoiceAt(0), "auto");
  assert.equal(toolChoiceAt(7), "any");
  assert.equal(gives400(7), true);
  assert.equal(gives400(3), false);
  assert.equal(STOP_BY_STEP.length, CHOICE_BY_STEP.length);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-agents-llm-decides");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, STOP_BY_STEP.length);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("every Text has Bangla and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(t.en && bangla.test(t.bn), t.en);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let n = 1; n <= 50; n++) {
      const chips = aiAgentsLlmDecidesChips(s, n);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(aiAgentsLlmDecidesChips(s, undefined).length >= 2);
  }
});

test("the pass rate chip follows the slider", () => {
  const at1 = aiAgentsLlmDecidesChips(4, 1);
  const at50 = aiAgentsLlmDecidesChips(4, 50);
  assert.equal(at1.find((c) => c.label.en === "Pass rate")?.value, "1 / 1");
  assert.equal(at50.find((c) => c.label.en === "Pass rate")?.value, "46 / 50");
  assert.equal(aiAgentsLlmDecidesChips(4, undefined).find((c) => c.label.en === "Runs")?.value, "50 / 50");
});

test("chips show stop_reason and tool_choice values", () => {
  assert.equal(aiAgentsLlmDecidesChips(1, undefined)[0]?.value, "tool_use");
  assert.equal(aiAgentsLlmDecidesChips(7, undefined)[1]?.value, "any");
});
