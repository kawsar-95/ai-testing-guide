import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-advanced-rag-failures.ts";
import { advancedRagFailuresChips } from "../lib/visuals/advanced-rag-failures-chips.ts";
import { MODES, MULTIHOP_FOUND, MULTIHOP_NEEDED, bestPosition, brokenColumn, chunkKinds, chunksInPrompt, clampChunks, diluted, modeAt, usedAt, DEFAULT_CHUNKS, MAX_CHUNKS, MIN_CHUNKS } from "../lib/visuals/advanced-rag-failures.ts";

test("the table of the page: six modes with fixed retrieval and context levels", () => {
  assert.deepEqual(MODES.map((m) => [m.id, m.retrieved, m.context]), [
    ["contradiction", "yes", "yes"],
    ["duplicate", "yes", "yes"],
    ["multihop", "partly", "partly"],
    ["stale", "yes", "yes"],
    ["crosslang", "no", "no"],
    ["dilution", "yes", "yes"],
  ]);
});

test("the first broken column names the failure", () => {
  assert.equal(brokenColumn(1, 8), "used");
  assert.equal(brokenColumn(2, 8), null);
  assert.equal(brokenColumn(3, 8), "retrieved");
  assert.equal(brokenColumn(5, 8), "retrieved");
  assert.equal(brokenColumn(0, 8), null);
});

test("multi-hop: needs three, finds one", () => {
  assert.equal(MULTIHOP_NEEDED, 3);
  assert.equal(MULTIHOP_FOUND, 1);
  assert.equal(chunksInPrompt(3, 8), 1);
});

test("the aha: 8 chunks with the best in the middle is ignored, 4 or fewer is used", () => {
  assert.equal(DEFAULT_CHUNKS, 8);
  assert.equal(usedAt(6, 8), false);
  assert.equal(usedAt(6, 4), true);
  assert.equal(usedAt(6, 1), true);
  assert.equal(usedAt(6, 12), false);
  assert.equal(diluted(8, 0), false);
  assert.equal(diluted(8, 7), false);
});

test("the fix step puts the best chunk first, so it is used at every slider value", () => {
  for (let n = MIN_CHUNKS; n <= MAX_CHUNKS; n++) {
    assert.equal(bestPosition(7, n), 0);
    assert.equal(usedAt(7, n), true);
    assert.equal(chunkKinds(7, n).indexOf("best"), 0);
    assert.equal(chunkKinds(6, n).length, n);
  }
  assert.equal(modeAt(7)?.id, "dilution");
  assert.equal(clampChunks(99), 12);
  assert.equal(clampChunks(-3), 1);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: 12 }, (_, i) => i + 1)]) {
      const chips = advancedRagFailuresChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the slider at the dilution step", () => {
  assert.equal(advancedRagFailuresChips(6, 8)[2]?.value, "✗");
  assert.equal(advancedRagFailuresChips(6, 4)[2]?.value, "✓");
  assert.equal(advancedRagFailuresChips(6, 8)[3]?.value, "8");
  assert.equal(advancedRagFailuresChips(6, 3)[3]?.value, "3");
  assert.equal(advancedRagFailuresChips(5, 8)[0]?.value, "✗");
  assert.equal(advancedRagFailuresChips(3, 8)[0]?.value, "½");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "advanced-rag-failures");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn));
});
