import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-agents-build-context.ts";
import { aiAgentsBuildContextChips } from "../lib/visuals/ai-agents-build-context-chips.ts";
import {
  LIMIT,
  SIZE_DEFAULT,
  SIZE_MAX,
  SIZE_MIN,
  SIZE_STEP,
  THRESHOLD,
  compactionTurn,
  fmtK,
  ruleKept,
  sceneFor,
  usedAt,
} from "../lib/visuals/ai-agents-build-context.ts";

test("the default size reaches compaction at turn 14, as the page's example does", () => {
  assert.equal(compactionTurn(SIZE_DEFAULT), 14);
  assert.ok(usedAt(14, SIZE_DEFAULT) > THRESHOLD);
  assert.ok(usedAt(13, SIZE_DEFAULT) <= THRESHOLD);
});

test("a bigger tool output brings compaction sooner (the slider)", () => {
  let last = Infinity;
  for (let size = SIZE_MIN; size <= SIZE_MAX; size += SIZE_STEP) {
    const turn = compactionTurn(size);
    assert.ok(turn <= last);
    last = turn;
  }
  assert.ok(compactionTurn(SIZE_MIN) > compactionTurn(SIZE_MAX));
});

test("the window grows on turns 1 to 3 and drops after compaction", () => {
  const used = [0, 1, 2, 3].map((s) => sceneFor(s, SIZE_DEFAULT).used);
  assert.deepEqual(used, [18000, 58000, 98000, 186000]);
  assert.ok(sceneFor(3, SIZE_DEFAULT).used > THRESHOLD);
  assert.equal(sceneFor(4, SIZE_DEFAULT).used, 23000);
  assert.ok(sceneFor(4, SIZE_DEFAULT).used < sceneFor(3, SIZE_DEFAULT).used);
});

test("the aha: the rule is lost after compaction, then kept once it is in CLAUDE.md", () => {
  assert.equal(sceneFor(0, SIZE_DEFAULT).ruleWhere, "prompt");
  assert.equal(sceneFor(5, SIZE_DEFAULT).ruleWhere, "lost");
  assert.equal(sceneFor(6, SIZE_DEFAULT).ruleWhere, "claude");
  assert.equal(sceneFor(7, SIZE_DEFAULT).ruleWhere, "claude");
  assert.deepEqual([3, 4, 5, 6, 7].map(ruleKept), [null, null, false, true, true]);
});

test("the big file still hurts: one re-read takes the slider size", () => {
  const scene = sceneFor(7, SIZE_DEFAULT);
  assert.equal(scene.used, 63100);
  assert.equal(scene.added, SIZE_DEFAULT);
  assert.equal(sceneFor(7, 10000).used, 33100);
});

test("the used tokens are the sum of the segments and stay inside the limit at every step and size", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let size = SIZE_MIN; size <= SIZE_MAX; size += SIZE_STEP) {
      const scene = sceneFor(s, size);
      assert.equal(scene.used, scene.segments.reduce((t, p) => t + p.tokens, 0));
      assert.ok(scene.used <= LIMIT);
    }
  }
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, SIZE_MIN, SIZE_DEFAULT, SIZE_MAX]) {
      const chips = aiAgentsBuildContextChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(aiAgentsBuildContextChips(3, SIZE_DEFAULT)[0]?.value, "186k / 200k");
  assert.equal(aiAgentsBuildContextChips(3, SIZE_DEFAULT)[1]?.value, "14k");
  assert.equal(aiAgentsBuildContextChips(3, SIZE_DEFAULT)[2]?.value, "14");
  assert.equal(aiAgentsBuildContextChips(1, 10000)[0]?.value, "28k / 200k");
  assert.notEqual(aiAgentsBuildContextChips(2, SIZE_MIN)[0]?.value, aiAgentsBuildContextChips(2, SIZE_MAX)[0]?.value);
  assert.equal(aiAgentsBuildContextChips(0, undefined)[3]?.value, "—");
  assert.equal(aiAgentsBuildContextChips(5, undefined)[3]?.value, "✗");
  assert.equal(aiAgentsBuildContextChips(6, undefined)[3]?.value, "✓");
});

test("fmtK writes tokens as k", () => {
  assert.equal(fmtK(186000), "186k");
  assert.equal(fmtK(23100), "23.1k");
});

test("the def has 5 to 8 steps, the right id, short captions and learn steps in range", () => {
  assert.equal(DEF.id, "ai-agents-build-context");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
