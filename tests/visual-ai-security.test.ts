import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-security.ts";
import { aiSecurityChips } from "../lib/visuals/ai-security-chips.ts";
import { GATES, NO_FIXES, DEFAULT_FIXES, attackWorks, fixCount, fixesAt, firstClosed, gatesShown, mailLeaked, openGates, parseFixes, type Fixes } from "../lib/visuals/ai-security.ts";

const ALL: Fixes = { functionality: true, permissions: true, autonomy: true };

test("there are 3 gates, the page's 3 causes", () => {
  assert.deepEqual(GATES, ["functionality", "permissions", "autonomy"]);
});

test("the aha: the attack works only with no fix, any one fix breaks it", () => {
  assert.equal(attackWorks(NO_FIXES), true);
  for (const g of GATES) assert.equal(attackWorks({ ...NO_FIXES, [g]: true }), false);
  assert.equal(attackWorks(ALL), false);
});

test("mail leaks at step 4 with no fix and never before", () => {
  for (let s = 0; s < 4; s++) assert.equal(mailLeaked(s, NO_FIXES), 0);
  assert.equal(mailLeaked(4, ALL), 1);
  assert.equal(mailLeaked(5, NO_FIXES), 1);
  assert.equal(mailLeaked(5, DEFAULT_FIXES), 0);
});

test("the reader's fixes count only from step 5", () => {
  assert.deepEqual(fixesAt(4, ALL), NO_FIXES);
  assert.deepEqual(fixesAt(5, ALL), ALL);
  assert.equal(firstClosed(5, { ...NO_FIXES, permissions: true }), 1);
  assert.equal(firstClosed(5, NO_FIXES), -1);
});

test("gates are revealed one by one", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(gatesShown), [0, 0, 1, 2, 3, 3, 3]);
  assert.equal(openGates(3, NO_FIXES), 2);
  assert.equal(openGates(6, ALL), 0);
});

test("parseFixes reads the switches and defaults for anything else", () => {
  assert.deepEqual(parseFixes(undefined), DEFAULT_FIXES);
  assert.equal(fixCount(parseFixes({ functionality: true, permissions: true, autonomy: false })), 2);
});

test("the def has 5 to 8 steps, short captions, learn steps in range", () => {
  assert.equal(DEF.id, "ai-security");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) assert.ok(s.body.en.split(/\s+/).length <= 40);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every switch combination", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, NO_FIXES, DEFAULT_FIXES, ALL]) {
      const chips = aiSecurityChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips show the aha", () => {
  const val = (step: number, live: unknown, i: number) => aiSecurityChips(step, live)[i]?.value;
  assert.equal(val(4, undefined, 0), "3 / 3");
  assert.equal(val(4, undefined, 1), "1");
  assert.equal(val(5, NO_FIXES, 2), "1");
  assert.equal(val(5, DEFAULT_FIXES, 2), "0");
  assert.equal(val(5, DEFAULT_FIXES, 1), "1 / 3");
  assert.equal(val(6, ALL, 0), "0 / 3");
});
