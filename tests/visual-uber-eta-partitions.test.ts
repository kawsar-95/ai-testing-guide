import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-uber-eta-partitions.ts";
import { uberEtaPartitionsChips } from "../lib/visuals/uber-eta-partitions-chips.ts";
import {
  BAY_AREA_BORDER,
  BAY_AREA_NODES,
  R_DEFAULT,
  R_MAX,
  R_MIN,
  borderCount,
  clampR,
  edgeMinutes,
  fewerTimes,
  modeAt,
  nodeCount,
  visitedAt,
} from "../lib/visuals/uber-eta-partitions.ts";

test("the page's numbers: 500,000 nodes become about 700", () => {
  assert.equal(BAY_AREA_NODES, 500000);
  assert.equal(BAY_AREA_BORDER, 700);
});

test("node counts of the example disc follow the circle area", () => {
  assert.equal(nodeCount(3), 29);
  assert.equal(nodeCount(6), 113);
  assert.equal(nodeCount(8), 197);
});

test("the aha: borders are fewer than all nodes, and the gap grows with the radius", () => {
  for (let r = R_MIN; r <= R_MAX; r++) assert.ok(borderCount(r) < nodeCount(r));
  assert.ok(fewerTimes(R_MAX) > fewerTimes(R_MIN));
  assert.ok(visitedAt(6, R_DEFAULT) < visitedAt(3, R_DEFAULT));
  assert.equal(visitedAt(6, R_DEFAULT), borderCount(R_DEFAULT));
  assert.equal(visitedAt(3, R_DEFAULT), nodeCount(R_DEFAULT));
});

test("modes and edge weights follow the steps", () => {
  assert.equal(modeAt(0), "plain");
  assert.equal(modeAt(2), "all");
  assert.equal(modeAt(4), "cut");
  assert.equal(modeAt(5), "inner");
  assert.equal(modeAt(7), "border");
  assert.equal(edgeMinutes(0), 0);
  assert.equal(edgeMinutes(1), 10);
  assert.equal(edgeMinutes(7), 40);
});

test("the slider value is clamped to a whole radius", () => {
  assert.equal(clampR(undefined), R_DEFAULT);
  assert.equal(clampR(1), R_MIN);
  assert.equal(clampR(99), R_MAX);
  assert.equal(clampR(5.4), 5);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "uber-eta-partitions");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla letters in bn", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});

test("the chips exist for every step and every radius", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: R_MAX - R_MIN + 1 }, (_, k) => R_MIN + k)]) {
      const chips = uberEtaPartitionsChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(uberEtaPartitionsChips(0, 3)[0]?.value, "29");
  assert.equal(uberEtaPartitionsChips(0, 8)[0]?.value, "197");
  assert.equal(uberEtaPartitionsChips(0, undefined)[0]?.value, `${nodeCount(R_DEFAULT)}`);
  assert.equal(uberEtaPartitionsChips(6, 6)[1]?.value, `${borderCount(6)} / ${nodeCount(6)}`);
  assert.equal(uberEtaPartitionsChips(7, 6)[2]?.value, "40 min");
  assert.equal(uberEtaPartitionsChips(6, 6).length, 4);
});
