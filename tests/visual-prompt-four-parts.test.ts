import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-prompt-four-parts.ts";
import { promptFourPartsChips } from "../lib/visuals/prompt-four-parts-chips.ts";
import {
  ADDED_AT,
  BANGLA_DROP,
  BAD_EXAMPLE_PASS,
  LAST_STEP,
  PART_ORDER,
  SCENES,
  examplesCount,
  formatMatch,
  outputKind,
  partsCount,
  passRate,
  spreadAt,
} from "../lib/visuals/prompt-four-parts.ts";

test("a prompt has four parts: role, task, format, examples", () => {
  assert.deepEqual([...PART_ORDER], ["role", "task", "format", "examples"]);
  assert.equal(SCENES.length, 7);
  assert.equal(ADDED_AT.examples, 3);
});

test("parts grow from 1 to 4 and the pass rate (example numbers) grows with them", () => {
  assert.deepEqual([0, 1, 2, 3].map(partsCount), [1, 2, 3, 4]);
  assert.deepEqual([0, 1, 2, 3].map((s) => passRate(s, "en")), [40, 55, 75, 92]);
});

test("the aha: a bad example drops the pass rate and is copied", () => {
  assert.equal(passRate(4, "en"), BAD_EXAMPLE_PASS);
  assert.ok(passRate(4, "en") < passRate(3, "en"));
  assert.equal(outputKind(4), "copied");
  assert.equal(spreadAt(4), "wrong");
  assert.equal(partsCount(4), 4);
});

test("format and examples are reported from the step", () => {
  assert.equal(formatMatch(1), false);
  assert.equal(formatMatch(2), true);
  assert.equal(examplesCount(2), 0);
  assert.equal(examplesCount(3), 1);
  assert.equal(outputKind(0), "loose");
  assert.equal(outputKind(2), "json");
  assert.equal(outputKind(5), "reasoned");
  assert.equal(spreadAt(0), "loose");
  assert.equal(spreadAt(3), "tight");
});

test("Bangla costs the example drop in points at every step", () => {
  for (let s = 0; s <= LAST_STEP; s++) assert.equal(passRate(s, "bn"), passRate(s, "en") - BANGLA_DROP);
});

test("chips exist for every step and every language", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "en", "bn"]) {
      const chips = promptFourPartsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the step and the language", () => {
  assert.equal(promptFourPartsChips(0, undefined)[0]?.value, "1 / 4");
  assert.equal(promptFourPartsChips(0, "en")[3]?.value, "40%");
  assert.equal(promptFourPartsChips(3, "en")[0]?.value, "4 / 4");
  assert.equal(promptFourPartsChips(3, "en")[3]?.value, "92%");
  assert.equal(promptFourPartsChips(3, "bn")[3]?.value, "82%");
  assert.equal(promptFourPartsChips(2, "en")[1]?.value, "✓");
  assert.equal(promptFourPartsChips(1, "en")[1]?.value, "✗");
  assert.equal(promptFourPartsChips(4, "en")[2]?.value, "1 ✗");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "prompt-four-parts");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every bn text has Bangla", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...learn.map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
