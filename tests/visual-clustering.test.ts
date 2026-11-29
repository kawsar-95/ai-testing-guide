import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-clustering.ts";
import { clusteringChips } from "../lib/visuals/clustering-chips.ts";
import {
  EVICTION_WAIT_MIN,
  MAX_NODES,
  MIN_NODES,
  clampNodes,
  copiesRunning,
  leftHasQuorum,
  quorumNeeded,
  rightHasQuorum,
  sceneAt,
  sidesWithQuorum,
  splitSizes,
} from "../lib/visuals/clustering.ts";

test("quorum is floor(N/2)+1", () => {
  assert.equal(quorumNeeded(5), 3);
  assert.equal(quorumNeeded(6), 4);
  assert.equal(quorumNeeded(3), 2);
  assert.equal(quorumNeeded(7), 4);
});

test("the aha: 5 nodes split 3/2 and one side has quorum; 6 nodes split 3/3 and none does", () => {
  assert.deepEqual(splitSizes(5), { left: 3, right: 2 });
  assert.deepEqual(splitSizes(6), { left: 3, right: 3 });
  assert.equal(leftHasQuorum(5), true);
  assert.equal(rightHasQuorum(5), false);
  assert.equal(sidesWithQuorum(5), 1);
  assert.equal(sidesWithQuorum(6), 0);
});

test("never more than one side has quorum, for every cluster size", () => {
  for (let n = MIN_NODES; n <= MAX_NODES; n++) {
    assert.ok(sidesWithQuorum(n) <= 1);
    assert.equal(sidesWithQuorum(n), n % 2 === 1 ? 1 : 0);
    const s = splitSizes(n);
    assert.equal(s.left + s.right, n);
  }
});

test("the Kubernetes eviction wait is the page's 5 minutes", () => {
  assert.equal(EVICTION_WAIT_MIN, 5);
  assert.equal(clusteringChips(1, 5).find((c) => c.value === "5 min")?.label.en, "Eviction wait");
});

test("copies of the service: 1 before the split, 2 in split brain, 1 or 0 after quorum, 2 with fencing off", () => {
  assert.equal(copiesRunning(0, 5), 1);
  assert.equal(copiesRunning(1, 5), 1);
  assert.equal(copiesRunning(2, 5), 2);
  assert.equal(copiesRunning(4, 5), 1);
  assert.equal(copiesRunning(4, 6), 0);
  assert.equal(copiesRunning(5, 5), 1);
  assert.equal(copiesRunning(6, 5), 2);
  assert.equal(sceneAt(5, 5).rightOff, true);
  assert.equal(sceneAt(5, 6).rightOff, false);
  assert.equal(sceneAt(2, 5).linkUp, false);
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 3, 4, 5, 6, 7, 99]) {
      const chips = clusteringChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(clusteringChips(3, 5)[0]?.value, "3 of 5");
  assert.equal(clusteringChips(3, 6)[0]?.value, "4 of 6");
  assert.equal(clusteringChips(3, undefined)[0]?.value, "3 of 5");
  assert.equal(clusteringChips(3, 5)[1]?.value, "3 / 2");
  assert.equal(clusteringChips(3, 6)[1]?.value, "3 / 3");
  assert.equal(clusteringChips(4, 5).at(-1)?.value, "1");
  assert.equal(clusteringChips(4, 6).at(-1)?.value, "0");
  assert.equal(clampNodes(100), MAX_NODES);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "clustering");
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
