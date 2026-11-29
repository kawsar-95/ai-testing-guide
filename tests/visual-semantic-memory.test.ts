import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-semantic-memory.ts";
import { semanticMemoryChips } from "../lib/visuals/semantic-memory-chips.ts";
import { answerIsClear, conflictCount, factCount, factsAt, possibleAnswers } from "../lib/visuals/semantic-memory.ts";

test("nothing is stored before the chatbot writes, then 2 facts", () => {
  assert.equal(factCount(0, true), 0);
  assert.equal(factCount(1, true), 2);
  assert.equal(factCount(4, false), 2);
});

test("the aha: update leaves 2 facts and no conflict, insert only leaves 3 facts and 2 that disagree", () => {
  assert.equal(factCount(5, true), 2);
  assert.equal(conflictCount(5, true), 0);
  assert.equal(factCount(5, false), 3);
  assert.equal(conflictCount(5, false), 2);
});

test("no conflicts before the change", () => {
  for (let s = 0; s <= 4; s++) for (const u of [true, false]) assert.equal(conflictCount(s, u), 0);
});

test("update replaces the old fact; insert only keeps it", () => {
  assert.ok(!factsAt(6, true).some((f) => f.value === "pytest"));
  assert.ok(factsAt(6, false).some((f) => f.value === "pytest"));
});

test("the answer is clear after an update and ambiguous after insert only", () => {
  assert.deepEqual(possibleAnswers(3, false), ["pytest"]);
  assert.deepEqual(possibleAnswers(6, true), ["new runner"]);
  assert.equal(possibleAnswers(6, false).length, 2);
  assert.ok(answerIsClear(6, true));
  assert.ok(!answerIsClear(6, false));
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "semantic-memory");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0 && /[\u0980-\u09FF]/.test(s.body.bn));
    assert.ok((s.changed?.length ?? 0) <= 2);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const n = DEF.learn?.length ?? 0;
  assert.ok(n >= 3 && n <= 5);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = semanticMemoryChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the switch", () => {
  assert.equal(semanticMemoryChips(5, true)[0]?.value, "2");
  assert.equal(semanticMemoryChips(5, true)[1]?.value, "0");
  assert.equal(semanticMemoryChips(5, false)[0]?.value, "3");
  assert.equal(semanticMemoryChips(5, false)[1]?.value, "2");
  assert.equal(semanticMemoryChips(6, false)[2]?.value, "2");
  assert.equal(semanticMemoryChips(6, true)[2]?.value, "1");
});
