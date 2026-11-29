import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-rag-kb-update-gate.ts";
import { ragKbUpdateGateChips } from "../lib/visuals/rag-kb-update-gate-chips.ts";
import { FAILED_RETRIEVAL, HAND_WRITTEN, MAX_SCENARIOS, SPLIT, cellTags, failedCells, passRate, sceneFor } from "../lib/visuals/rag-kb-update-gate.ts";

test("the example split adds up to the scenario budget", () => {
  assert.equal(SPLIT.llm + SPLIT.retrieval + SPLIT.history, MAX_SCENARIOS);
  assert.equal(cellTags("generated").length, MAX_SCENARIOS);
  assert.equal(cellTags("handwritten").length, HAND_WRITTEN);
});

test("the aha: generated set fails 3 and blocks, hand-written set passes and deploys", () => {
  const gen = sceneFor(5, "generated");
  assert.equal(gen.failed, FAILED_RETRIEVAL);
  assert.equal(gen.failedByTag.retrieval, 3);
  assert.equal(gen.gate, "block");
  const old = sceneFor(5, "handwritten");
  assert.equal(old.failed, 0);
  assert.equal(old.gate, "deploy");
});

test("any failure blocks, none deploys, and the gate waits until step 5", () => {
  assert.equal(sceneFor(4, "generated").gate, "waiting");
  assert.equal(sceneFor(6, "generated").failed, 0);
  assert.equal(sceneFor(6, "generated").gate, "deploy");
});

test("nothing is judged before step 3 and counts only grow", () => {
  assert.equal(sceneFor(2, "generated").failed, 0);
  assert.equal(sceneFor(2, "generated").judged, false);
  assert.equal(sceneFor(0, "generated").total, 0);
  assert.equal(sceneFor(1, "generated").total, 20);
  assert.equal(sceneFor(2, "generated").answered, 20);
});

test("failing cells are the retrieval ones and match the count", () => {
  const cells = failedCells(3, "generated");
  const tags = cellTags("generated");
  assert.equal(cells.filter(Boolean).length, 3);
  cells.forEach((f, i) => f && assert.equal(tags[i], "retrieval"));
  assert.equal(failedCells(3, "handwritten").filter(Boolean).length, 0);
});

test("pass rate is passed / scenarios", () => {
  assert.equal(passRate(3, "generated"), "17 / 20");
  assert.equal(passRate(3, "handwritten"), "20 / 20");
  assert.equal(passRate(1, "generated"), "–");
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "generated", "handwritten"]) {
      const chips = ragKbUpdateGateChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  const c = ragKbUpdateGateChips(5, "generated");
  assert.equal(c[0]?.value, "20");
  assert.equal(c[1]?.value, "0 / 3 / 0");
  assert.equal(c[2]?.value, "17 / 20");
  assert.equal(c[3]?.value, "block");
  assert.equal(ragKbUpdateGateChips(5, "handwritten")[3]?.value, "deploy");
  assert.equal(ragKbUpdateGateChips(5, undefined)[3]?.value, "block");
});

test("the def has 5 to 8 steps, the right id, short captions and learn steps in range", () => {
  assert.equal(DEF.id, "rag-kb-update-gate");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters in bn", () => {
  const texts: { en: string; bn: string }[] = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});
