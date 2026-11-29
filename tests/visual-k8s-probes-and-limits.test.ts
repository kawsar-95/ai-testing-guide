import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k8s-probes-and-limits.ts";
import { k8sProbesAndLimitsChips } from "../lib/visuals/k8s-probes-and-limits-chips.ts";
import {
  DEFAULT_THRESHOLD,
  MEMORY,
  OOM_EXIT_CODE,
  PERIOD_SECONDS,
  SLOTS,
  clampThreshold,
  detectSeconds,
  failuresInRow,
  memory,
  readyPods,
  restarts,
  rowFor,
  trafficOn,
} from "../lib/visuals/k8s-probes-and-limits.ts";

const BN = /[\u0980-\u09FF]/;

test("the page's defaults: threshold 3, period 10 s, detect time 30 s", () => {
  assert.equal(DEFAULT_THRESHOLD, 3);
  assert.equal(PERIOD_SECONDS, 10);
  assert.equal(detectSeconds(3), 30);
  assert.equal(detectSeconds(1), 10);
  assert.equal(detectSeconds(6), 60);
  assert.equal(clampThreshold(undefined), 3);
  assert.equal(clampThreshold(99), 6);
  assert.equal(clampThreshold(0), 1);
});

test("the aha: a failed readiness probe stops traffic with 0 restarts; liveness leads to a restart", () => {
  assert.equal(trafficOn(1), true);
  assert.equal(trafficOn(2), false);
  assert.equal(readyPods(2), 0);
  assert.equal(restarts(2), 0);
  assert.equal(failuresInRow(2, 3), 3);
  assert.equal(rowFor("liveness", 3, 3).filter((o) => o === "fail").length, 3);
  assert.equal(restarts(3), 0);
  assert.equal(restarts(4), 1);
});

test("the failed cells follow the threshold and the rest of the slots are unused", () => {
  for (let t = 1; t <= 6; t++) {
    const row = rowFor("readiness", 2, t);
    assert.equal(row.length, SLOTS);
    assert.equal(row.filter((o) => o === "fail").length, t);
    assert.equal(row.filter((o) => o === "unused").length, SLOTS - t);
  }
  assert.deepEqual(rowFor("startup", 0, 3), ["wait"]);
  assert.deepEqual(rowFor("startup", 1, 3), ["ok"]);
});

test("memory: request 50, limit 100, tries 250 MiB, OOMKilled with exit code 137", () => {
  assert.equal(MEMORY.request, 50);
  assert.equal(MEMORY.limit, 100);
  assert.equal(MEMORY.tries, 250);
  assert.equal(OOM_EXIT_CODE, 137);
  assert.equal(memory(5).wants, 250);
  assert.ok(memory(4).wants < MEMORY.limit);
  assert.equal(restarts(6), 2);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 2, 3, 4, 5, 6]) {
      const chips = k8sProbesAndLimitsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the slider", () => {
  assert.equal(k8sProbesAndLimitsChips(0, undefined)[1]?.value, "30 s");
  assert.equal(k8sProbesAndLimitsChips(0, 3)[1]?.value, "30 s");
  assert.equal(k8sProbesAndLimitsChips(0, 1)[1]?.value, "10 s");
  assert.equal(k8sProbesAndLimitsChips(0, 6)[1]?.value, "60 s");
  assert.equal(k8sProbesAndLimitsChips(3, 5)[0]?.value, "5 / 5");
  assert.equal(k8sProbesAndLimitsChips(0, 5)[0]?.value, "0 / 5");
  assert.equal(k8sProbesAndLimitsChips(6, 3)[2]?.value, "2");
  assert.equal(k8sProbesAndLimitsChips(5, 3)[3]?.value, "250 MiB");
});

test("the def has 5 to 8 steps with the right id and captions of 40 words or fewer", () => {
  assert.equal(DEF.id, "k8s-probes-and-limits");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.title.en.split(/\s+/).length <= 5, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
});

test("learn steps are in range and there are 3 to 5", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters in bn", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(BN.test(t.bn), t.en);
});
