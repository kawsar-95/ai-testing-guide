import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-multimodal-ocr-quality.ts";
import { multimodalOcrQualityChips } from "../lib/visuals/multimodal-ocr-quality-chips.ts";
import {
  CHART,
  DEGRADE_PCT,
  FIELDS,
  TOTAL_CHARS,
  answersDiffer,
  cer,
  cerText,
  extracted,
  fieldPasses,
  fieldsPassed,
  levelFor,
  levelFromLive,
  notFoundPasses,
  peakIndex,
  wrongChars,
} from "../lib/visuals/multimodal-ocr-quality.ts";

const total = FIELDS.find((f) => f.id === "total")!;

test("the page's example: 45.60 read as 4S.60 is 1 wrong character of 5, error rate 0.20", () => {
  assert.equal(extracted(total, 1), "4S.60");
  assert.equal(cer(total, 1), 0.2);
  assert.equal(cerText(cer(total, 1)), "0.20");
});

test("a clean read has no errors and every field passes", () => {
  for (const f of FIELDS) assert.equal(extracted(f, 0), f.expected);
  assert.equal(fieldsPassed(0), FIELDS.length);
  assert.equal(wrongChars(0), 0);
});

test("the aha: with a limit of zero one wrong character fails the whole field", () => {
  assert.equal(total.limit, 0);
  assert.equal(fieldPasses(total, 1), false);
  assert.equal(fieldsPassed(1), FIELDS.length - 1);
});

test("worse images add wrong characters and never remove them", () => {
  let last = -1;
  for (let l = 0; l < DEGRADE_PCT.length; l++) {
    assert.ok(wrongChars(l) >= last);
    last = wrongChars(l);
  }
  assert.ok(wrongChars(4) > wrongChars(1));
  assert.ok(fieldsPassed(4) <= fieldsPassed(1));
  assert.ok(wrongChars(4) < TOTAL_CHARS);
});

test("steps and slider map to levels", () => {
  assert.equal(levelFor(0, 100), 0);
  assert.equal(levelFor(1, 100), 1);
  assert.equal(levelFor(2, undefined), 1);
  assert.equal(levelFor(7, 100), 4);
  assert.equal(levelFromLive(60), 2);
});

test("two questions get two different answers, the chart names March 120, not-found must say so", () => {
  assert.ok(answersDiffer());
  assert.equal(CHART[peakIndex()]?.month, "Mar");
  assert.equal(CHART[peakIndex()]?.value, 120);
  assert.equal(notFoundPasses(true), true);
  assert.equal(notFoundPasses(false), false);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...DEGRADE_PCT]) {
      const chips = multimodalOcrQualityChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the slider on the steps that use it", () => {
  assert.equal(multimodalOcrQualityChips(2, undefined)[0]?.value, "0.20");
  assert.equal(multimodalOcrQualityChips(2, undefined)[1]?.value, "2 / 3");
  assert.equal(multimodalOcrQualityChips(3, 0)[1]?.value, "3 / 3");
  assert.equal(multimodalOcrQualityChips(7, 0)[0]?.value, `0 / ${TOTAL_CHARS}`);
  assert.notEqual(multimodalOcrQualityChips(7, 100)[0]?.value, multimodalOcrQualityChips(7, 0)[0]?.value);
  assert.equal(multimodalOcrQualityChips(1, 100)[0]?.value, "0.20");
});

test("the def has 5 to 8 steps, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "multimodal-ocr-quality");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(((s.changed ?? [])?.length ?? 0) >= 1 && ((s.changed ?? [])?.length ?? 0) <= 2);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});
