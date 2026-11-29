import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-pacelc.ts";
import { pacelcChips } from "../lib/visuals/pacelc-chips.ts";
import { LOCAL_MS, N_REPLICAS, WAN_MS, isConsistent, parseLive, readSet, sceneFor, updatedCount, writeWaitMs } from "../lib/visuals/pacelc.ts";

const BN = /[\u0980-\u09FF]/;

test("the page's rule: consistent exactly when R + W is more than N", () => {
  for (let r = 1; r <= N_REPLICAS; r++) {
    for (let w = 1; w <= N_REPLICAS; w++) assert.equal(isConsistent(N_REPLICAS, r, w), r + w > N_REPLICAS);
  }
  assert.equal(isConsistent(3, 2, 2), true);
  assert.equal(isConsistent(3, 1, 2), false);
});

test("the aha: a bigger W waits longer, and wide area makes W = 3 slow", () => {
  assert.deepEqual([...LOCAL_MS], [5, 20, 40]);
  assert.equal(writeWaitMs(1, false), 5);
  assert.equal(writeWaitMs(2, false), 20);
  assert.equal(writeWaitMs(3, false), 40);
  assert.equal(writeWaitMs(3, true), WAN_MS[2]);
  assert.equal(writeWaitMs(2, true), 20);
});

test("scenes: sync waits for all, async for one, step 5 is R + W = N", () => {
  assert.equal(sceneFor(2, undefined).w, 3);
  assert.equal(sceneFor(2, undefined).consistent, true);
  assert.equal(sceneFor(3, undefined).w, 1);
  assert.equal(sceneFor(3, undefined).consistent, false);
  const s5 = sceneFor(5, { w: 3, r: 3 });
  assert.equal(s5.r + s5.w, s5.n);
  assert.equal(s5.consistent, false);
  assert.equal(sceneFor(0, undefined).n, 1);
  assert.equal(sceneFor(6, undefined).wan, true);
});

test("sliders only count where they work, and bad values fall back", () => {
  assert.equal(sceneFor(4, { w: 3, r: 1 }).w, 3);
  assert.equal(sceneFor(1, { w: 3, r: 1 }).w, 1);
  assert.deepEqual(parseLive("x"), { w: 2, r: 2 });
  assert.deepEqual(parseLive({ w: 9, r: 0 }), { w: 3, r: 1 });
});

test("a read set that overlaps the write set sees the new value", () => {
  for (let r = 1; r <= 3; r++) {
    for (let w = 1; w <= 3; w++) {
      const written = updatedCount(w);
      const overlap = readSet(r).some((i) => i < written);
      assert.equal(overlap, isConsistent(3, r, w));
    }
  }
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    const lives: unknown[] = [undefined];
    for (let w = 1; w <= 3; w++) for (let r = 1; r <= 3; r++) lives.push({ w, r });
    for (const live of lives) {
      const chips = pacelcChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the sliders at the quorum step", () => {
  const a = pacelcChips(4, { w: 3, r: 1 });
  assert.equal(a[1]?.value, "40 ms");
  assert.equal(a[2]?.value, "4 > 3");
  assert.equal(a[3]?.value, "no");
  const b = pacelcChips(4, { w: 1, r: 1 });
  assert.equal(b[1]?.value, "5 ms");
  assert.equal(b[2]?.value, "2 ≤ 3");
  assert.equal(b[3]?.value, "yes");
  assert.equal(pacelcChips(6, { w: 3, r: 1 })[1]?.value, "120 ms");
  assert.equal(pacelcChips(0, undefined)[0]?.value, "1");
});

test("the def has 5 to 8 steps, the right id, short captions and learn steps in range", () => {
  assert.equal(DEF.id, "pacelc");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(BN.test(t.bn), t.en);
});
