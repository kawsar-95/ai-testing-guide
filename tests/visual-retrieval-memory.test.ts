import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-retrieval-memory.ts";
import { retrievalMemoryChips } from "../lib/visuals/retrieval-memory-chips.ts";
import { DEFAULT_K, KEY_RANK, MAX_K, MIN_K, STORE_SIZE, clampK, isEdge, keyPosition, keyStatus, retrieved } from "../lib/visuals/retrieval-memory.ts";

test("the example: a store of 8 docs, key doc at rank 3", () => {
  assert.equal(STORE_SIZE, 8);
  assert.equal(KEY_RANK, 3);
  assert.equal(MIN_K, 1);
  assert.equal(MAX_K, 8);
});

test("the aha: k 1-2 miss the key doc, k 3 uses it, k 4-8 bury it in the middle", () => {
  for (const k of [1, 2]) assert.equal(keyStatus(k), "missed");
  assert.equal(keyStatus(3), "used");
  for (let k = 4; k <= MAX_K; k++) assert.equal(keyStatus(k), "risky");
});

test("retrieval and position follow k", () => {
  assert.equal(retrieved(2), false);
  assert.equal(retrieved(3), true);
  assert.equal(keyPosition(2), null);
  assert.equal(keyPosition(8), 3);
  assert.ok(isEdge(1, 5) && isEdge(5, 5) && !isEdge(3, 5));
});

test("clampK keeps k in range and defaults bad input", () => {
  assert.equal(clampK(0), 1);
  assert.equal(clampK(99), 8);
  assert.equal(clampK(undefined), DEFAULT_K);
  assert.equal(clampK(4.4), 4);
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "retrieval-memory");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0 && /[\u0980-\u09FF]/.test(s.body.bn));
    assert.ok((s.changed?.length ?? 0) <= 2);
  }
});

test("learn steps are in range", () => {
  assert.ok(DEF.learn && DEF.learn.length >= 3 && DEF.learn.length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every Text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(t.en && bangla.test(t.bn));
});

test("chips exist for every step and every k", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: MAX_K }, (_, i) => i + 1)]) {
      const chips = retrievalMemoryChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chip values follow k", () => {
  assert.equal(retrievalMemoryChips(0, undefined)[0]?.value, "3 / 8");
  assert.equal(retrievalMemoryChips(0, 5)[0]?.value, "5 / 8");
  assert.equal(retrievalMemoryChips(2, 2)[1]?.value, "–");
  assert.equal(retrievalMemoryChips(2, 6)[1]?.value, "3 / 6");
  assert.equal(retrievalMemoryChips(6, 3)[2]?.value, "✓");
  assert.equal(retrievalMemoryChips(6, 7)[2]?.value, "?");
  assert.equal(retrievalMemoryChips(6, 1)[2]?.value, "✗");
});
