import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-concepts-observability.ts";
import { aiConceptsObservabilityChips } from "../lib/visuals/ai-concepts-observability-chips.ts";
import { CHILD_MS, SPANS, SPAN_COUNT, TOTAL_MS, errorsAt, modelCallAfterFailure, msAt, secText, slowestChild, spansAt, visibleSpans } from "../lib/visuals/ai-concepts-observability.ts";

test("the trace is one root span and five child spans in the page's order", () => {
  assert.equal(SPAN_COUNT, 6);
  assert.deepEqual(SPANS.map((s) => s.name), ["invoke_agent test-fixer", "chat <model>", "execute_tool read_file", "chat <model>", "execute_tool edit_file", "execute_tool run_tests"]);
});

test("the aha: only run_tests has an error.type, and no model call follows it", () => {
  assert.deepEqual(SPANS.filter((s) => s.error).map((s) => s.id), ["tests"]);
  assert.equal(SPANS[5]?.error, "timeout");
  assert.equal(modelCallAfterFailure(), false);
});

test("durations are the page's example numbers and children fit inside the root", () => {
  assert.equal(TOTAL_MS, 41000);
  assert.equal(CHILD_MS, 37200);
  assert.ok(CHILD_MS <= TOTAL_MS);
  for (const s of SPANS) assert.ok(s.startMs + s.durMs <= TOTAL_MS);
  assert.equal(slowestChild(5, true)?.id, "tests");
});

test("spans grow with the step when the full trace is logged", () => {
  let last = 0;
  for (let s = 0; s <= 6; s++) {
    assert.ok(spansAt(s, true) >= last);
    last = spansAt(s, true);
  }
  assert.equal(spansAt(6, true), 6);
  assert.equal(visibleSpans(3, true).length, 4);
  assert.equal(msAt(5, true), 37200);
  assert.equal(msAt(6, true), 41000);
});

test("with only the final answer logged you can read no span and find no error", () => {
  for (let s = 0; s <= 6; s++) {
    assert.equal(spansAt(s, false), 0);
    assert.equal(errorsAt(s, false), 0);
  }
  assert.equal(errorsAt(5, true), 1);
});

test("secText", () => {
  assert.equal(secText(30000), "30 s");
  assert.equal(secText(100), "0.1 s");
  assert.equal(secText(41000), "41 s");
});

test("the def has 5 to 8 steps, the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "ai-concepts-observability");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 45);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(/[\u0980-\u09FF]/.test(c.text.bn));
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = aiConceptsObservabilityChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the switch", () => {
  assert.equal(aiConceptsObservabilityChips(5, true)[0]?.value, "6 / 6");
  assert.equal(aiConceptsObservabilityChips(5, true)[1]?.value, "37.2 s");
  assert.equal(aiConceptsObservabilityChips(5, true).find((c) => c.label.en === "Slowest span")?.value, "30 s");
  assert.equal(aiConceptsObservabilityChips(5, false)[0]?.value, "0 / 6");
  assert.equal(aiConceptsObservabilityChips(5, undefined)[0]?.value, "6 / 6");
});
