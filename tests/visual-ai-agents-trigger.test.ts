import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-agents-trigger.ts";
import { aiAgentsTriggerChips } from "../lib/visuals/ai-agents-trigger-chips.ts";
import { actorAllowed, eventStarts, firstInputAt, matchCount, PATHS_FILTER, PR_FILES, runsStarted, sourceAt, statusAt } from "../lib/visuals/ai-agents-trigger.ts";

test("the paths filter: a tests/ change starts the agent, a docs-only change does not", () => {
  assert.equal(eventStarts(true, PATHS_FILTER, PR_FILES.tests), true);
  assert.equal(eventStarts(true, PATHS_FILTER, PR_FILES.docs), false);
  assert.equal(matchCount("tests"), 2);
  assert.equal(matchCount("docs"), 0);
});

test("an empty filter lets any matching event start; a non-matching event never starts", () => {
  assert.equal(eventStarts(true, [], PR_FILES.docs), true);
  assert.equal(eventStarts(false, [], PR_FILES.tests), false);
});

test("actor rules: write access, no author check for a schedule, bots refused unless allowed", () => {
  assert.equal(actorAllowed("person", true), true);
  assert.equal(actorAllowed("person", false), false);
  assert.equal(actorAllowed("schedule", false), true);
  assert.equal(actorAllowed("bot", true), false);
  assert.equal(actorAllowed("bot", true, true), true);
});

test("the aha: the same pull request gives 4 runs with tests/ and 3 runs with docs only", () => {
  assert.equal(runsStarted(7, "tests"), 4);
  assert.equal(runsStarted(7, "docs"), 3);
  assert.equal(statusAt(3, "tests"), "started");
  assert.equal(statusAt(3, "docs"), "skipped");
  assert.equal(statusAt(7, "tests"), "refused");
});

test("each trigger gives its own first input; skipped and refused runs give none", () => {
  assert.equal(firstInputAt(0, "tests"), "request");
  assert.equal(firstInputAt(2, "tests"), "event facts");
  assert.equal(firstInputAt(4, "tests"), "saved prompt");
  assert.equal(firstInputAt(6, "tests"), "task");
  assert.equal(firstInputAt(3, "docs"), null);
  assert.equal(firstInputAt(7, "tests"), null);
  assert.deepEqual([0, 2, 4, 6, 7].map(sourceAt), ["person", "event", "schedule", "parent", "bot"]);
});

test("runs started never goes down as the step grows", () => {
  for (const mode of ["tests", "docs"] as const) {
    let last = 0;
    for (let s = 0; s < 8; s++) {
      assert.ok(runsStarted(s, mode) >= last);
      last = runsStarted(s, mode);
    }
  }
});

test("chips exist for every step and both toggle values, and follow the toggle", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "tests", "docs"]) {
      const chips = aiAgentsTriggerChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(aiAgentsTriggerChips(7, "tests")[0]?.value, "4");
  assert.equal(aiAgentsTriggerChips(7, "docs")[0]?.value, "3");
  assert.equal(aiAgentsTriggerChips(3, "tests")[2]?.value, "2 / 3");
  assert.equal(aiAgentsTriggerChips(3, "docs")[2]?.value, "0 / 2");
  assert.equal(aiAgentsTriggerChips(5, undefined)[3]?.value, "06:05 UTC");
});

test("the def has 5 to 8 steps, the right id, and short captions", () => {
  assert.equal(DEF.id, "ai-agents-trigger");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every Text has Bangla and every learn step is in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn));
});
