import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-harness-agent-loop.ts";
import { harnessAgentLoopChips } from "../lib/visuals/harness-agent-loop-chips.ts";
import { MAX_TURNS_MAX, MAX_TURNS_MIN, TOOL_TURNS, TURNS_NEEDED, cellKind, clampMax, outcomeFor, resultAt, toolFor, turnsUsed } from "../lib/visuals/harness-agent-loop.ts";

const HAS_BN = /[\u0980-\u09FF]/;

test("the aha: the task needs 6 turns, so max_turns 6 or more succeeds and less fails", () => {
  assert.equal(TOOL_TURNS, 5);
  assert.equal(TURNS_NEEDED, 6);
  for (let m = MAX_TURNS_MIN; m <= MAX_TURNS_MAX; m++) {
    assert.equal(outcomeFor(m), m >= 6 ? "success" : "error_max_turns");
  }
});

test("turns used never pass the limit and end at the right number", () => {
  for (let m = MAX_TURNS_MIN; m <= MAX_TURNS_MAX; m++) {
    for (let s = 0; s <= 7; s++) assert.ok(turnsUsed(s, m) <= m);
  }
  assert.equal(turnsUsed(5, 8), 6);
  assert.equal(turnsUsed(5, 3), 3);
  assert.equal(turnsUsed(4, 8), 5);
});

test("cells: tool turns, one final turn, locked past the limit", () => {
  assert.equal(cellKind(5, 5, 8), "tool");
  assert.equal(cellKind(6, 5, 8), "final");
  assert.equal(cellKind(7, 5, 8), "open");
  assert.equal(cellKind(4, 5, 3), "locked");
  assert.equal(cellKind(1, 0, 3), "open");
});

test("clampMax and tools", () => {
  assert.equal(clampMax(99), 8);
  assert.equal(clampMax(0), 1);
  assert.equal(clampMax(undefined), 3);
  assert.equal(toolFor(1), "read_file");
  assert.equal(toolFor(99), toolFor(TOOL_TURNS));
});

test("result is shown only at the end, and Esc on the last step", () => {
  assert.equal(resultAt(2, 6), "…");
  assert.equal(resultAt(6, 6), "success");
  assert.equal(resultAt(6, 5), "error_max_turns");
  assert.equal(resultAt(7, 6), "Esc");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "harness-agent-loop");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every def text has Bangla", () => {
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(HAS_BN.test(l.text.bn));
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(t.en && HAS_BN.test(t.bn), t.en);
});

test("chips exist on every step for every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: MAX_TURNS_MAX }, (_, i) => i + 1)]) {
      const chips = harnessAgentLoopChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && HAS_BN.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the slider", () => {
  assert.equal(harnessAgentLoopChips(0, undefined)[1]?.value, "3");
  assert.equal(harnessAgentLoopChips(5, 3)[0]?.value, "3 / 3");
  assert.equal(harnessAgentLoopChips(5, 3)[2]?.value, "error_max_turns");
  assert.equal(harnessAgentLoopChips(5, 6)[0]?.value, "6 / 6");
  assert.equal(harnessAgentLoopChips(6, 8)[2]?.value, "success");
  assert.equal(harnessAgentLoopChips(7, 8)[2]?.value, "Esc");
});
