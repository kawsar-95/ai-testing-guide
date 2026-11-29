import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-cncf-build-deliver.ts";
import { cncfBuildDeliverChips } from "../lib/visuals/cncf-build-deliver-chips.ts";
import { clampReplicas, history, lintErrors, renderedObjects, replicasAt, revisionNow, SET_DEFAULT, SLIDER_MAX, SLIDER_MIN } from "../lib/visuals/cncf-build-deliver.ts";

test("install gives revision 1, an upgrade 2, a rollback 3 (each adds one)", () => {
  assert.equal(revisionNow(3, 3), 0);
  assert.equal(revisionNow(4, 3), 1);
  assert.equal(revisionNow(5, 3), 2);
  assert.equal(revisionNow(6, 3), 3);
});

test("the aha: a rollback adds a new revision with the content of revision 1", () => {
  const list = history(6, 3);
  const last = list[list.length - 1];
  assert.equal(last?.rev, 3);
  assert.equal(last?.kind, "rollback");
  assert.equal(last?.copyOf, 1);
  assert.equal(last?.replicas, list[0]?.replicas);
  assert.notEqual(last?.replicas, list[1]?.replicas);
});

test("the page's numbers: default replicas 1, --set 3, 4 rendered objects", () => {
  assert.equal(replicasAt(0, 3), 1);
  assert.equal(replicasAt(2, 3), 3);
  assert.equal(renderedObjects(2, 3), 4);
  assert.equal(renderedObjects(1, 3), 0);
});

test("replicaCount 0 breaks the schema: 2 lint errors, no render, no upgrade", () => {
  assert.equal(lintErrors(0), 2);
  assert.equal(lintErrors(1), 0);
  assert.equal(renderedObjects(2, 0), 0);
  assert.equal(revisionNow(5, 0), 1);
  assert.equal(revisionNow(6, 0), 2);
});

test("clampReplicas keeps the slider in range", () => {
  assert.equal(clampReplicas(99), SLIDER_MAX);
  assert.equal(clampReplicas(-4), SLIDER_MIN);
  assert.equal(clampReplicas(undefined), SET_DEFAULT);
  assert.equal(clampReplicas(2.4), 2);
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3, 4, 5]) {
      const chips = cncfBuildDeliverChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value !== "");
    }
  }
  assert.equal(cncfBuildDeliverChips(0, 5)[0]?.value, "1");
  assert.equal(cncfBuildDeliverChips(2, 5)[0]?.value, "5");
  assert.equal(cncfBuildDeliverChips(2, 0)[1]?.value, "0");
  assert.equal(cncfBuildDeliverChips(3, 0)[2]?.value, "2");
  assert.equal(cncfBuildDeliverChips(3, 4)[2]?.value, "0");
});

test("the revision chip counts up and the last step shows 3", () => {
  const rev = (s: number, live: unknown) => cncfBuildDeliverChips(s, live).find((c) => c.label.en === "Revision")?.value;
  assert.equal(rev(3, 3), undefined);
  assert.equal(rev(4, 3), "1");
  assert.equal(rev(5, 3), "2");
  assert.equal(rev(6, 3), "3");
  assert.equal(rev(5, 0), "1");
  assert.equal(cncfBuildDeliverChips(6, 3)[0]?.value, "1");
});

test("the def has 5 to 8 steps, the right id, captions of 40 words or less", () => {
  assert.equal(DEF.id, "cncf-build-deliver");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
});

test("learn steps are in range and every text has Bangla letters", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...learn.map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
