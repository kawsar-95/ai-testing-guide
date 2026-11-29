import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k8s-service-and-pvc.ts";
import { k8sServiceAndPvcChips } from "../lib/visuals/k8s-service-and-pvc-chips.ts";
import { CLUSTER_IP, POD_COUNT, POD_IPS, STORAGE_FROM, boundVolumes, claimState, endpointCount, endpointIps, matchingPods, requestRefused, typoFor } from "../lib/visuals/k8s-service-and-pvc.ts";

test("the aha: a right selector gives 3 endpoints, a typo gives 0 and a refused request", () => {
  assert.equal(endpointCount(false), POD_COUNT);
  assert.equal(endpointCount(true), 0);
  assert.equal(matchingPods(true), 0);
  assert.equal(requestRefused(true), true);
  assert.equal(requestRefused(false), false);
});

test("the page's numbers: cluster IP and the first two Pod IPs", () => {
  assert.equal(CLUSTER_IP, "10.96.62.252");
  assert.deepEqual(POD_IPS.slice(0, 2), ["10.244.0.32", "10.244.0.33"]);
  assert.deepEqual(endpointIps(true), []);
  assert.equal(endpointIps(false).length, POD_COUNT);
});

test("the typo is on from step 4 until the reader chooses", () => {
  assert.equal(typoFor(3, undefined), false);
  assert.equal(typoFor(4, undefined), true);
  assert.equal(typoFor(1, true), true);
  assert.equal(typoFor(4, false), false);
});

test("the claim is Pending, then Bound one-to-one, then Pending with no match", () => {
  assert.equal(claimState(4), null);
  assert.equal(claimState(STORAGE_FROM), "Pending");
  assert.equal(claimState(6), "Bound");
  assert.equal(claimState(7), "Pending");
  assert.equal(boundVolumes(6), 1);
  assert.equal(boundVolumes(7), 0);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = k8sServiceAndPvcChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the selector control", () => {
  const ok = k8sServiceAndPvcChips(2, false).find((c) => c.label.en === "Endpoints");
  const bad = k8sServiceAndPvcChips(2, true).find((c) => c.label.en === "Endpoints");
  assert.equal(ok?.value, "3 / 3");
  assert.equal(bad?.value, "0 / 3");
  assert.equal(k8sServiceAndPvcChips(1, true)[0]?.value, "app=wbe");
  assert.equal(k8sServiceAndPvcChips(4, undefined).find((c) => c.label.en === "Endpoints")?.value, "0 / 3");
});

test("the storage chips show the claim state", () => {
  assert.equal(k8sServiceAndPvcChips(5, undefined)[1]?.value, "Pending");
  assert.equal(k8sServiceAndPvcChips(6, undefined)[1]?.value, "Bound");
  assert.equal(k8sServiceAndPvcChips(7, undefined)[1]?.value, "Pending");
  assert.equal(k8sServiceAndPvcChips(6, undefined)[0]?.value, "100Mi · RWO");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k8s-service-and-pvc");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bn = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bn.test(t.bn), t.en);
});
