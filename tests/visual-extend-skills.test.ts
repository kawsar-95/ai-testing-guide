import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-extend-skills.ts";
import { extendSkillsChips } from "../lib/visuals/extend-skills-chips.ts";
import {
  ALLOWED_TOOLS,
  CONTEXT_CAPACITY_LINES,
  SKILLS,
  bodiesLoaded,
  contextLines,
  descriptionCount,
  descriptionInContext,
  preApproved,
  startedBy,
  unusedBodyLines,
  usedBodyLines,
} from "../lib/visuals/extend-skills.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("at the start only the descriptions are in context: 3 lines, no body", () => {
  assert.equal(SKILLS.length, 3);
  assert.equal(descriptionCount(false), 3);
  assert.equal(bodiesLoaded(0), 0);
  assert.equal(contextLines(0, false), 3);
});

test("the aha: the body costs context only after use", () => {
  assert.equal(bodiesLoaded(2), 0);
  assert.equal(bodiesLoaded(3), 1);
  assert.equal(contextLines(3, false), 3 + usedBodyLines());
  assert.ok(contextLines(3, false) > contextLines(2, false));
  assert.ok(unusedBodyLines() > 0);
  assert.ok(contextLines(6, false) < 3 + usedBodyLines() + unusedBodyLines());
  assert.ok(contextLines(6, false) <= CONTEXT_CAPACITY_LINES);
});

test("disable-model-invocation removes the description, and you start the skill", () => {
  assert.equal(descriptionCount(true), 2);
  assert.equal(descriptionInContext("find-bug", true), false);
  assert.equal(descriptionInContext("test-design", true), true);
  assert.equal(startedBy(true), "you");
  assert.equal(startedBy(false), "claude");
  assert.equal(contextLines(0, true), 2);
  assert.equal(contextLines(3, true), 2 + usedBodyLines());
});

test("the allowed-tools grant lasts for the invoking turn and clears after", () => {
  assert.deepEqual(ALLOWED_TOOLS, ["Read", "Grep", "Glob"]);
  assert.equal(preApproved(3), 0);
  assert.equal(preApproved(4), 3);
  assert.equal(preApproved(5), 3);
  assert.equal(preApproved(6), 0);
});

test("the def has 5 to 8 steps, the right id, and captions of at most 40 words", () => {
  assert.equal(DEF.id, "extend-skills");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every Bangla text has Bangla letters", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.match(t.bn, BANGLA);
  }
});

test("the chips follow the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = extendSkillsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(extendSkillsChips(0, undefined)[0]?.value, "3 / 3");
  assert.equal(extendSkillsChips(0, false)[0]?.value, "3 / 3");
  assert.equal(extendSkillsChips(0, true)[0]?.value, "2 / 3");
  assert.equal(extendSkillsChips(0, false)[1]?.value, "3");
  assert.equal(extendSkillsChips(0, true)[1]?.value, "2");
});

test("the chips show the body after use and the tool grant", () => {
  assert.equal(extendSkillsChips(3, false)[1]?.value, `${3 + usedBodyLines()}`);
  assert.equal(extendSkillsChips(3, true)[1]?.value, `${2 + usedBodyLines()}`);
  assert.equal(extendSkillsChips(3, false).length, 2);
  assert.equal(extendSkillsChips(4, false).length, 3);
  assert.equal(extendSkillsChips(4, false)[2]?.value, "3 / 3");
  assert.equal(extendSkillsChips(6, false)[2]?.value, "0 / 3");
});
