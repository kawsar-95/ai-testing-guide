import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k8s-architecture-create-pod.ts";
import { k8sArchitectureCreatePodChips } from "../lib/visuals/k8s-architecture-create-pod-chips.ts";
import { GRACE_SECONDS, MAX_SILENCE_SECONDS, NODES, bestNode, feasibleNodes, graceLeft, podPhase, readyFor, silenceFor } from "../lib/visuals/k8s-architecture-create-pod.ts";

test("the grace period is the page's 50 seconds", () => {
  assert.equal(GRACE_SECONDS, 50);
  assert.equal(MAX_SILENCE_SECONDS, 90);
});

test("the aha: Ready turns Unknown only after more than 50 s of silence", () => {
  assert.equal(readyFor(0), "True");
  assert.equal(readyFor(50), "True");
  assert.equal(readyFor(51), "Unknown");
  assert.equal(readyFor(90), "Unknown");
  assert.equal(graceLeft(30), 20);
  assert.equal(graceLeft(80), 0);
});

test("the scheduler filters first, then scores only the feasible nodes", () => {
  assert.equal(NODES.length, 4);
  assert.equal(feasibleNodes().length, 2);
  assert.equal(bestNode().id, "node-b");
  assert.equal(bestNode().score, 72);
  assert.ok(feasibleNodes().every((n) => n.passesFilter));
});

test("the Pod is Pending until the kubelet starts it", () => {
  assert.equal(podPhase(0), "none");
  assert.equal(podPhase(1), "Pending");
  assert.equal(podPhase(3), "Pending");
  assert.equal(podPhase(4), "Running");
});

test("silence is 0 before the heartbeats, follows the slider after, and is clamped", () => {
  assert.equal(silenceFor(2, 70), 0);
  assert.equal(silenceFor(6, undefined), 30);
  assert.equal(silenceFor(7, undefined), 60);
  assert.equal(silenceFor(7, 20), 20);
  assert.equal(silenceFor(7, 500), 90);
  assert.equal(silenceFor(7, -5), 0);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k8s-architecture-create-pod");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("every learn step is in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters in bn", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 30, 50, 51, 90]) {
      const chips = k8sArchitectureCreatePodChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the slider and the steps", () => {
  assert.equal(k8sArchitectureCreatePodChips(1, undefined)[0]?.value, "Pending");
  assert.equal(k8sArchitectureCreatePodChips(2, undefined)[1]?.value, "2 / 4");
  assert.equal(k8sArchitectureCreatePodChips(3, undefined)[2]?.value, "node-b · 72");
  assert.equal(k8sArchitectureCreatePodChips(4, undefined)[0]?.value, "Running");
  assert.equal(k8sArchitectureCreatePodChips(7, 40)[1]?.value, "40 / 50 s");
  assert.equal(k8sArchitectureCreatePodChips(7, 40)[2]?.value, "True");
  assert.equal(k8sArchitectureCreatePodChips(7, 51)[2]?.value, "Unknown");
  assert.equal(k8sArchitectureCreatePodChips(7, undefined)[2]?.value, "Unknown");
  assert.equal(k8sArchitectureCreatePodChips(6, undefined)[2]?.value, "True");
});
