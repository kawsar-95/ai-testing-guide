import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-aws-compute-storage.ts";
import { awsComputeStorageChips } from "../lib/visuals/aws-compute-storage-chips.ts";
import {
  MAX_STOPPED_HOURS,
  clampHours,
  computeBilled,
  computeCents,
  ebsCents,
  formatCents,
  peakCents,
  stateAt,
  volumeExists,
} from "../lib/visuals/aws-compute-storage.ts";

test("only running is billed, and stopping while you hibernate", () => {
  assert.equal(stateAt(0), "pending");
  assert.equal(computeBilled(0), false);
  assert.equal(computeBilled(1), true);
  assert.equal(computeBilled(2), false);
  assert.equal(computeBilled(3), false);
  assert.equal(stateAt(3), "stopped");
  assert.equal(computeBilled(4), true);
  assert.equal(computeBilled(5), true);
  assert.equal(computeBilled(6), false);
});

test("the aha: a stop halts compute but the disk meter keeps climbing", () => {
  assert.equal(computeCents(3), computeCents(2));
  assert.equal(computeCents(2), 20);
  assert.ok(ebsCents(3, 720) > ebsCents(3, 0));
  assert.ok(ebsCents(3, 720) > computeCents(3));
  assert.equal(formatCents(ebsCents(3, 720)), "$4.11");
});

test("50 GB at $0.08 is $4.00 for a 720-hour month (example rate)", () => {
  // volume hours at step 3 = 20 + stopped, so stopped 700 = 720 hours
  assert.equal(ebsCents(3, 700), 400);
});

test("the disk meter never goes down while the volume exists", () => {
  for (const live of [0, 240, 720]) {
    let last = 0;
    for (let s = 0; s < DEF.steps.length; s++) {
      const c = ebsCents(s, live);
      assert.ok(c >= last);
      last = c;
    }
  }
  assert.equal(ebsCents(6, 240), ebsCents(5, 240));
  assert.ok(ebsCents(7, 240) > ebsCents(6, 240));
  assert.equal(volumeExists(6), false);
  assert.equal(computeCents(7), computeCents(6));
});

test("the slider value is clamped and defaults to 240", () => {
  assert.equal(clampHours(undefined), 240);
  assert.equal(clampHours(-5), 0);
  assert.equal(clampHours(9999), MAX_STOPPED_HOURS);
  assert.ok(peakCents(0) >= 1);
});

test("the chips follow every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 240, 720]) {
      const chips = awsComputeStorageChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(awsComputeStorageChips(3, undefined)[1]?.value, formatCents(ebsCents(3, 240)));
  assert.notEqual(awsComputeStorageChips(3, 0)[1]?.value, awsComputeStorageChips(3, 720)[1]?.value);
  assert.equal(awsComputeStorageChips(3, 720)[0]?.value, "$0.20");
  assert.equal(awsComputeStorageChips(3, 0)[2]?.value, "stopped");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "aws-compute-storage");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
