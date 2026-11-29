import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-osi-model.ts";
import { osiModelChips } from "../lib/visuals/osi-model-chips.ts";
import { FAIL_LAYER, LAYERS, barLabel, barsFor, checksToFind, failBar, focusLayers, layerCount, walkState } from "../lib/visuals/osi-model.ts";

test("seven layers, numbered 7 at the top to 1 at the bottom", () => {
  assert.deepEqual(LAYERS.map((l) => l.no), [7, 6, 5, 4, 3, 2, 1]);
  assert.equal(layerCount("osi"), 7);
});

test("the Internet model has four layers and the top three OSI layers join into Application", () => {
  assert.equal(layerCount("internet"), 4);
  const bars = barsFor("internet");
  assert.deepEqual(bars.map((b) => b.name.en), ["Application", "Transport", "Internet", "Link"]);
  assert.deepEqual(bars[0]?.layers, [7, 6, 5]);
  assert.deepEqual(bars[3]?.layers, [2, 1]);
  assert.equal(barLabel(bars[0]!).en, "7–5 Application");
});

test("bars cover every slot exactly once in both models", () => {
  for (const model of ["osi", "internet"] as const) {
    const slots = barsFor(model).flatMap((b) => Array.from({ length: b.span }, (_, i) => b.slot + i));
    assert.deepEqual(slots, [0, 1, 2, 3, 4, 5, 6]);
  }
});

test("the aha: the walk stops at the failing layer, 4 checks of 7 in OSI, 3 of 4 in Internet", () => {
  assert.equal(FAIL_LAYER, 4);
  assert.equal(checksToFind("osi"), 4);
  assert.equal(checksToFind("internet"), 3);
  assert.equal(failBar("internet").name.en, "Transport");
  const states = barsFor("osi").map((b) => walkState("osi", b));
  assert.deepEqual(states, ["unchecked", "unchecked", "unchecked", "fail", "ok", "ok", "ok"]);
});

test("focus layers by step", () => {
  assert.deepEqual(focusLayers(1), [7, 6, 5]);
  assert.deepEqual(focusLayers(2), [4]);
  assert.deepEqual(focusLayers(3), [3, 2, 1]);
  assert.deepEqual(focusLayers(0), []);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "osi-model");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("chips exist for every step and every model value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "osi", "internet"]) {
      const chips = osiModelChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the model switch", () => {
  assert.equal(osiModelChips(0, "osi")[0]?.value, "7");
  assert.equal(osiModelChips(0, "internet")[0]?.value, "4");
  assert.equal(osiModelChips(0, undefined)[0]?.value, "7");
  assert.equal(osiModelChips(6, "osi")[3]?.value, "4 / 7");
  assert.equal(osiModelChips(6, "internet")[3]?.value, "3 / 4");
  assert.equal(osiModelChips(5, "internet")[2]?.value, "Internet");
});
