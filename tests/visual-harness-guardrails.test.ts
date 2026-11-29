import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-harness-guardrails.ts";
import { harnessGuardrailsChips } from "../lib/visuals/harness-guardrails-chips.ts";
import {
  CHECKS_TOTAL,
  LAYERS,
  agentState,
  checksPassed,
  linkStates,
  movingLinks,
  pendingApprovals,
  reachedNodes,
  toolRuns,
  tokensBeforeHalt,
} from "../lib/visuals/harness-guardrails.ts";

test("there are four layers of checks", () => {
  assert.deepEqual([...LAYERS], ["input", "tool-before", "tool-after", "output"]);
  assert.equal(CHECKS_TOTAL, 4);
});

test("the aha: a tripped parallel check spends tokens, a first check spends none", () => {
  assert.equal(tokensBeforeHalt(true), 300);
  assert.equal(tokensBeforeHalt(false), 0);
  assert.equal(agentState(2, false), "off");
  assert.equal(agentState(2, true), "halted");
  assert.equal(linkStates(2, false).check, "skipped");
  assert.equal(linkStates(2, true).check, "request");
});

test("the agent only appears in step 1 and 2 when the check runs in parallel", () => {
  assert.ok(reachedNodes(1, true).includes("agent"));
  assert.ok(!reachedNodes(1, false).includes("agent"));
  assert.ok(!reachedNodes(2, false).includes("agent"));
  assert.deepEqual(movingLinks(1, false), []);
});

test("checks passed, tool runs and pending approvals follow the story", () => {
  assert.equal(checksPassed(4), 4);
  assert.equal(checksPassed(2), 0);
  assert.equal(toolRuns(4), 1);
  assert.equal(toolRuns(6), 0);
  assert.equal(pendingApprovals(5), 1);
  assert.equal(pendingApprovals(6), 0);
  assert.equal(linkStates(6, true).tool, "skipped");
});

test("the guardrails def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "harness-guardrails");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.ok(/[\u0980-\u09FF]/.test(t.bn), t.en);
  }
});

test("the chips exist on every step for every switch value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = harnessGuardrailsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the token chip follows the switch", () => {
  assert.equal(harnessGuardrailsChips(2, true)[0]?.value, "300");
  assert.equal(harnessGuardrailsChips(2, false)[0]?.value, "0");
  assert.equal(harnessGuardrailsChips(2, undefined)[0]?.value, "300");
  assert.equal(harnessGuardrailsChips(1, false)[0]?.value, "0");
  assert.equal(harnessGuardrailsChips(2, true)[1]?.value, "0 / 4");
});

test("later steps show checks, tool calls and pending approvals", () => {
  const four = harnessGuardrailsChips(4, undefined);
  assert.equal(four[0]?.value, "4 / 4");
  assert.equal(four[1]?.value, "1");
  const five = harnessGuardrailsChips(5, false);
  assert.equal(five.length, 3);
  assert.equal(five[2]?.value, "1");
  assert.equal(harnessGuardrailsChips(6, true)[2]?.value, "0");
});
