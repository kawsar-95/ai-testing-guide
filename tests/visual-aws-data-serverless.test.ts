import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-aws-data-serverless.ts";
import { awsDataServerlessChips } from "../lib/visuals/aws-data-serverless-chips.ts";
import {
  INIT_LIMIT_S,
  MAX_BURST,
  MIN_BURST,
  TIMEOUT_S,
  WARM_POOL,
  envsAt,
  newColdStarts,
  runSeconds,
  slotStates,
  timedOut,
  warmHits,
  writeState,
} from "../lib/visuals/aws-data-serverless.ts";

const BURSTS = Array.from({ length: MAX_BURST - MIN_BURST + 1 }, (_, i) => MIN_BURST + i);

test("the page numbers: Init limit 10 s, default timeout 3 s", () => {
  assert.equal(INIT_LIMIT_S, 10);
  assert.equal(TIMEOUT_S, 3);
});

test("the aha: a burst makes events minus the warm pool cold starts, the same burst again makes none", () => {
  for (const n of BURSTS) {
    assert.equal(newColdStarts(4, n), Math.max(0, n - WARM_POOL));
    assert.equal(envsAt(4, n), n);
    assert.equal(newColdStarts(5, n), 0);
    assert.equal(warmHits(5, n), n);
    assert.equal(envsAt(5, n), n);
  }
});

test("the first call is one cold start and one environment", () => {
  assert.equal(newColdStarts(1, 5), 1);
  assert.equal(envsAt(0, 5), 0);
  assert.equal(envsAt(1, 5), 1);
  assert.equal(envsAt(3, 5), 1);
});

test("the slots show init, then busy, then warm", () => {
  assert.equal(slotStates(1, 3)[0], "init");
  assert.equal(slotStates(2, 3)[0], "busy");
  assert.equal(slotStates(3, 3)[0], "warm");
  assert.deepEqual(slotStates(4, 3).slice(0, 4), ["busy", "init", "init", "empty"]);
  assert.equal(slotStates(5, 8).filter((s) => s === "busy").length, 8);
});

test("a run longer than the timeout is cut and resets the environment", () => {
  assert.equal(runSeconds(2), 0.5);
  assert.equal(timedOut(0.5), false);
  assert.equal(timedOut(runSeconds(6) ?? 0), true);
  assert.equal(slotStates(6, 3)[0], "reset");
  assert.equal(envsAt(6, 3), 2);
});

test("the role step refuses the write", () => {
  assert.equal(writeState(2), "ok");
  assert.equal(writeState(7), "denied");
  assert.equal(writeState(3), "idle");
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...BURSTS]) {
      const chips = awsDataServerlessChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(awsDataServerlessChips(4, 6)[0]?.value, "6");
  assert.equal(awsDataServerlessChips(4, 6)[1]?.value, "5");
  assert.equal(awsDataServerlessChips(4, 1)[1]?.value, "0");
  assert.equal(awsDataServerlessChips(5, 6)[1]?.value, "0");
  assert.equal(awsDataServerlessChips(5, 6)[2]?.value, "6");
  assert.equal(awsDataServerlessChips(6, 3)[2]?.value, "4 / 3 s");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "aws-data-serverless");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.match(l.text.bn, bangla);
  }
  for (const s of DEF.steps) {
    assert.match(s.title.bn, bangla);
    assert.match(s.body.bn, bangla);
    for (const c of s.changed ?? []) assert.match(c.text.bn, bangla);
  }
  assert.match(DEF.recap.bn, bangla);
});
