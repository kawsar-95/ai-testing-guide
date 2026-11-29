import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k8s-basics-rolling-update.ts";
import { k8sBasicsRollingUpdateChips } from "../lib/visuals/k8s-basics-rolling-update-chips.ts";
import { LAST_STEP, REPLICAS, SCALE_TO, finalReplicaSets, sceneFor, startsRollout } from "../lib/visuals/k8s-basics-rolling-update.ts";

test("the aha: only an image change starts a rollout and a second ReplicaSet", () => {
  assert.equal(startsRollout("image"), true);
  assert.equal(startsRollout("replicas"), false);
  assert.equal(finalReplicaSets("image"), 2);
  assert.equal(finalReplicaSets("replicas"), 1);
});

test("before the change both modes look the same", () => {
  for (let s = 0; s <= 2; s++) assert.deepEqual(sceneFor(s, "image"), sceneFor(s, "replicas"));
  assert.equal(sceneFor(1, "image").ready, REPLICAS);
});

test("deleting a Pod: ready dips to 2 of 3 and the ReplicaSet brings it back", () => {
  assert.equal(sceneFor(2, "image").ready, 2);
  assert.equal(sceneFor(2, "image").total, REPLICAS);
  assert.equal(sceneFor(3, "image").ready, REPLICAS);
});

test("rollout ends with the new ReplicaSet at 3 Pods and the old at 0", () => {
  const end = sceneFor(LAST_STEP, "image");
  assert.equal(end.oldPods.length, 0);
  assert.equal(end.newPods.length, REPLICAS);
  assert.equal(end.ready, REPLICAS);
  assert.equal(sceneFor(3, "image").templateChanged, true);
  assert.equal(sceneFor(3, "replicas").templateChanged, false);
});

test("scaling reuses the first ReplicaSet and ends at 5 of 5", () => {
  const end = sceneFor(LAST_STEP, "replicas");
  assert.equal(end.newExists, false);
  assert.equal(end.oldPods.length, SCALE_TO);
  assert.equal(end.ready, SCALE_TO);
  assert.equal(end.desired, SCALE_TO);
});

test("during the rollout the Pods never drop below the desired ready count", () => {
  for (let s = 3; s <= LAST_STEP; s++) assert.ok(sceneFor(s, "image").ready >= REPLICAS);
});

test("chips follow the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "image", "replicas"]) {
      const chips = k8sBasicsRollingUpdateChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  const last = DEF.steps.length - 1;
  assert.equal(k8sBasicsRollingUpdateChips(last, "image")[1]?.value, "3 / 3");
  assert.equal(k8sBasicsRollingUpdateChips(last, "image")[2]?.value, "2");
  assert.equal(k8sBasicsRollingUpdateChips(last, "image")[3]?.value, "0 / 3");
  assert.equal(k8sBasicsRollingUpdateChips(last, "replicas")[1]?.value, "5 / 5");
  assert.equal(k8sBasicsRollingUpdateChips(last, "replicas")[2]?.value, "1");
  assert.equal(k8sBasicsRollingUpdateChips(last, "replicas").length, 3);
  assert.equal(k8sBasicsRollingUpdateChips(0, undefined)[1]?.value, "0 / 3");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k8s-basics-rolling-update");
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
