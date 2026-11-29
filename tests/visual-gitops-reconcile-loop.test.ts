import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-gitops-reconcile-loop.ts";
import { gitopsReconcileLoopChips } from "../lib/visuals/gitops-reconcile-loop-chips.ts";
import { DEFAULT_SETTINGS, TOTAL, diffCount, prunedCount, readSettings, statusAt, syncRan, waitNote, worldAt } from "../lib/visuals/gitops-reconcile-loop.ts";

const ALL_ON = { auto: true, heal: true, prune: true };
const ALL_OFF = DEFAULT_SETTINGS;
const COMBOS = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => ({ auto: !!(n & 1), heal: !!(n & 2), prune: !!(n & 4) }));

test("all three settings are off by default", () => {
  assert.deepEqual(DEFAULT_SETTINGS, ALL_OFF);
  assert.deepEqual(readSettings(undefined), ALL_OFF);
  assert.deepEqual(readSettings(true), ALL_OFF);
  assert.equal(TOTAL, 3);
});

test("the aha: with all off the drift stays OutOfSync, with all on Git wins", () => {
  assert.equal(diffCount(6, ALL_OFF), 3);
  assert.equal(statusAt(6, ALL_OFF), "OutOfSync");
  assert.equal(diffCount(6, ALL_ON), 0);
  assert.equal(statusAt(6, ALL_ON), "Synced");
});

test("step 0 is Synced and the CI commit makes it OutOfSync for every setting", () => {
  for (const s of COMBOS) {
    assert.equal(statusAt(0, s), "Synced");
    assert.equal(diffCount(1, s), 1);
    assert.equal(statusAt(1, s), "OutOfSync");
  }
});

test("a sync happens only if automated sync is on", () => {
  assert.equal(diffCount(2, ALL_OFF), 1);
  assert.equal(diffCount(2, { auto: true, heal: false, prune: false }), 0);
  assert.equal(syncRan(2, { auto: false, heal: true, prune: true }), false);
  assert.equal(waitNote(2, ALL_OFF), "manual");
});

test("prune deletes the Service only if automated sync and prune are on", () => {
  assert.equal(prunedCount(4, { auto: true, heal: false, prune: false }), 0);
  assert.equal(worldAt(4, { auto: true, heal: false, prune: false }).live.svc, 1);
  assert.equal(prunedCount(4, { auto: false, heal: false, prune: true }), 0);
  assert.equal(prunedCount(4, { auto: true, heal: false, prune: true }), 1);
  assert.equal(waitNote(4, { auto: true, heal: false, prune: false }), "prune-off");
});

test("a hand edit is reverted only if self-heal is on", () => {
  const noHeal = { auto: true, heal: false, prune: true };
  assert.equal(diffCount(5, noHeal), 1);
  assert.equal(diffCount(6, noHeal), 1);
  assert.equal(waitNote(6, noHeal), "heal-off");
  assert.equal(diffCount(6, { auto: true, heal: true, prune: true }), 0);
  assert.equal(diffCount(6, { auto: false, heal: true, prune: true }), 3);
});

test("the diff never goes below 0 or above the resource count", () => {
  for (const s of COMBOS) for (let step = 0; step <= 6; step++) assert.ok(diffCount(step, s) >= 0 && diffCount(step, s) <= TOTAL);
});

test("the chips follow the settings on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ALL_OFF, ALL_ON, ...COMBOS]) {
      const chips = gitopsReconcileLoopChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(gitopsReconcileLoopChips(6, undefined)[0]?.value, "3 / 3");
  assert.equal(gitopsReconcileLoopChips(6, ALL_ON)[0]?.value, "0 / 3");
  assert.equal(gitopsReconcileLoopChips(6, ALL_ON)[1]?.value, "Synced");
  assert.equal(gitopsReconcileLoopChips(6, ALL_ON)[2]?.value, "1");
  assert.equal(gitopsReconcileLoopChips(0, ALL_OFF).length, 2);
});

test("the def has 5 to 8 steps, the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "gitops-reconcile-loop");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});

test("every Bangla text contains a Bangla letter", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
