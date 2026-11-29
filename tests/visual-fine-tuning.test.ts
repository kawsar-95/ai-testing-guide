import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-fine-tuning.ts";
import { fineTuningChips } from "../lib/visuals/fine-tuning-chips.ts";
import {
  BASE_GENERAL,
  BASE_NEW_TASK,
  DEFAULT_EPOCHS,
  LORA_MEMORY_FACTOR,
  LORA_PARAM_FACTOR,
  MAX_EPOCHS,
  MIN_EPOCHS,
  TRAIN_ROW_SCORE,
  epochsFrom,
  heldOutRows,
  trainRows,
  tunedGeneral,
  tunedNewTask,
} from "../lib/visuals/fine-tuning.ts";

test("the split: 1000 rows at test_size 0.2 give 800 train and 200 held-out rows", () => {
  assert.equal(heldOutRows(), 200);
  assert.equal(trainRows(), 800);
  assert.equal(heldOutRows(1000, 0.2) + trainRows(1000, 0.2), 1000);
  assert.equal(heldOutRows(500, 0.1), 50);
});

test("the aha: the new-task score climbs while the general score falls", () => {
  assert.equal(tunedNewTask(MIN_EPOCHS), BASE_NEW_TASK);
  assert.equal(tunedGeneral(MIN_EPOCHS), BASE_GENERAL);
  for (let e = MIN_EPOCHS + 1; e <= MAX_EPOCHS; e++) {
    assert.ok(tunedNewTask(e) >= tunedNewTask(e - 1));
    assert.ok(tunedGeneral(e) < tunedGeneral(e - 1));
  }
  assert.ok(tunedNewTask(DEFAULT_EPOCHS) > BASE_NEW_TASK);
  assert.ok(tunedGeneral(DEFAULT_EPOCHS) < BASE_GENERAL);
});

test("example numbers: 62 + 7 x epochs capped at 92, general 90 - 4 x epochs", () => {
  assert.equal(tunedNewTask(3), 83);
  assert.equal(tunedNewTask(5), 92);
  assert.equal(tunedGeneral(3), 78);
  assert.equal(tunedGeneral(5), 70);
});

test("train rows score a fake 100%, above any held-out score", () => {
  assert.equal(TRAIN_ROW_SCORE, 100);
  for (let e = MIN_EPOCHS; e <= MAX_EPOCHS; e++) assert.ok(TRAIN_ROW_SCORE > tunedNewTask(e));
});

test("the page's LoRA facts: 10,000 times fewer parameters, 3 times less GPU memory", () => {
  assert.equal(LORA_PARAM_FACTOR, 10000);
  assert.equal(LORA_MEMORY_FACTOR, 3);
});

test("epochsFrom keeps the slider value in range and defaults when not a number", () => {
  assert.equal(epochsFrom(undefined), DEFAULT_EPOCHS);
  assert.equal(epochsFrom(2), 2);
  assert.equal(epochsFrom(99), MAX_EPOCHS);
  assert.equal(epochsFrom(-4), MIN_EPOCHS);
});

test("the fine-tuning def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "fine-tuning");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("every learn item points at a real step", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist on every step for every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3, 4, 5]) {
      const chips = fineTuningChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider: new task up, general down, train rows 100%", () => {
  const newTask = (live: number) => fineTuningChips(5, live).find((c) => c.label.en === "New task")?.value;
  const general = (live: number) => fineTuningChips(5, live).find((c) => c.label.en === "General")?.value;
  assert.equal(newTask(0), "62% → 62%");
  assert.equal(newTask(3), "62% → 83%");
  assert.equal(general(0), "90% → 90%");
  assert.equal(general(5), "90% → 70%");
  assert.equal(fineTuningChips(1, undefined)[0]?.value, "800 / 200");
  assert.equal(fineTuningChips(6, 3)[1]?.value, "100%");
  assert.equal(fineTuningChips(6, 3)[0]?.value, "83%");
});
