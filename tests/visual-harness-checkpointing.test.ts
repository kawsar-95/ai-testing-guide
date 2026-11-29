import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-harness-checkpointing.ts";
import { harnessCheckpointingChips } from "../lib/visuals/harness-checkpointing-chips.ts";
import {
  DEFAULT_PICK,
  KEEP_MAX,
  SESSION_PROMPTS,
  UNTRACKED_COUNT,
  checkpointsKept,
  editsLeft,
  editsSoFar,
  editsUndone,
  filesEditCount,
  normalizePick,
  promptsKept,
  promptsSoFar,
  untrackedAfterRewind,
  untrackedSoFar,
} from "../lib/visuals/harness-checkpointing.ts";

test("the page's number: the harness keeps the 100 most recent checkpoints", () => {
  assert.equal(KEEP_MAX, 100);
  assert.equal(checkpointsKept(0), 1);
  assert.equal(checkpointsKept(3), SESSION_PROMPTS);
});

test("prompts and tracked edits grow with the steps", () => {
  let last = 0;
  for (let s = 0; s < DEF.steps.length; s++) {
    assert.ok(promptsSoFar(s) >= last);
    last = promptsSoFar(s);
  }
  assert.equal(editsSoFar(0), 0);
  assert.equal(editsSoFar(1), 1);
  assert.equal(editsSoFar(3), SESSION_PROMPTS);
});

test("the aha: a rewind undoes tracked edits but never the Bash file and the database row", () => {
  for (let pick = 1; pick <= SESSION_PROMPTS; pick++) {
    assert.equal(editsUndone(pick), SESSION_PROMPTS - pick + 1);
    assert.equal(editsLeft(pick), pick - 1);
    assert.equal(promptsKept(pick), pick - 1);
    assert.equal(untrackedAfterRewind(pick), UNTRACKED_COUNT);
    assert.equal(untrackedSoFar(3), untrackedAfterRewind(pick));
  }
  assert.equal(UNTRACKED_COUNT, 2);
});

test("files hold fewer edits after the rewind, the default pick undoes only the bad edit", () => {
  assert.equal(filesEditCount(4, 2), SESSION_PROMPTS);
  assert.equal(filesEditCount(5, 2), 1);
  assert.equal(editsUndone(DEFAULT_PICK), 1);
  assert.equal(untrackedSoFar(2), 0);
});

test("the slider value is clamped to a checkpoint", () => {
  assert.equal(normalizePick(undefined), DEFAULT_PICK);
  assert.equal(normalizePick(0), 1);
  assert.equal(normalizePick(99), SESSION_PROMPTS);
  assert.equal(normalizePick(3), 3);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "harness-checkpointing");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips exist on every step and follow every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 2, 3, 4, 5]) {
      const chips = harnessCheckpointingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(harnessCheckpointingChips(0, undefined)[0]?.value, "1 / 100");
  assert.equal(harnessCheckpointingChips(3, undefined)[0]?.value, "5 / 100");
});

test("the chips show the edits undone and the changes not undone after the rewind", () => {
  assert.equal(harnessCheckpointingChips(5, undefined)[1]?.value, "1");
  assert.equal(harnessCheckpointingChips(5, 1)[1]?.value, "5");
  assert.equal(harnessCheckpointingChips(5, 3)[1]?.value, "3");
  assert.equal(harnessCheckpointingChips(7, 2)[2]?.value, "2");
  assert.equal(harnessCheckpointingChips(2, 2).length, 2);
  assert.equal(harnessCheckpointingChips(4, 2)[1]?.value, "2");
});
