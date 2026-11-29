import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-research.ts";
import { aiResearchChips } from "../lib/visuals/ai-research-chips.ts";
import {
  KEY_FACTS,
  MAX_USES_MAX,
  MAX_USES_MIN,
  capBites,
  citedCount,
  clampMaxUses,
  factsMissing,
  isCited,
  pagesAt,
  poisonedCard,
  poisonedSeen,
  searchesAt,
  searchesRun,
} from "../lib/visuals/ai-research.ts";

const hasBangla = (s: string) => /[\u0980-\u09FF]/.test(s);

test("the aha: max_uses 2 stops early with a gap, max_uses 3 covers the question", () => {
  assert.equal(searchesRun(2), 2);
  assert.equal(capBites(2), true);
  assert.equal(factsMissing(2), 1);
  assert.equal(searchesRun(3), 3);
  assert.equal(capBites(3), false);
  assert.equal(factsMissing(3), 0);
  assert.equal(searchesRun(5), 3);
});

test("more searches mean more exposure: the poisoned page is read from the second search", () => {
  assert.equal(poisonedSeen(1), false);
  assert.equal(poisonedSeen(2), true);
  assert.equal(poisonedSeen(5), true);
  assert.equal(poisonedCard(), 2);
  assert.equal(isCited(poisonedCard(), 2), true);
  assert.equal(isCited(poisonedCard(), 1), false);
});

test("searches and pages grow with the step and never pass the cap", () => {
  for (let max = MAX_USES_MIN; max <= MAX_USES_MAX; max++) {
    let last = 0;
    let lastPages = 0;
    for (let s = 0; s < DEF.steps.length; s++) {
      assert.ok(searchesAt(s, max) >= last);
      assert.ok(searchesAt(s, max) <= max);
      assert.ok(pagesAt(s, max) >= lastPages);
      last = searchesAt(s, max);
      lastPages = pagesAt(s, max);
    }
    assert.equal(searchesAt(DEF.steps.length - 1, max), searchesRun(max));
    assert.equal(citedCount(max), searchesRun(max));
  }
});

test("clampMaxUses keeps the value in range and falls back on bad input", () => {
  assert.equal(clampMaxUses(0), MAX_USES_MIN);
  assert.equal(clampMaxUses(99), MAX_USES_MAX);
  assert.equal(clampMaxUses(undefined), 2);
  assert.equal(clampMaxUses("x"), 2);
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-research");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("every learn step is in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []) && (DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(hasBangla(l.text.bn));
  }
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(t.en && hasBangla(t.bn), t.en);
});

test("chips exist on every step for every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: MAX_USES_MAX }, (_, i) => i + 1)]) {
      const chips = aiResearchChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && hasBangla(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(aiResearchChips(0, 4)[0]?.value, "0 / 4");
  assert.equal(aiResearchChips(5, 2)[0]?.value, "2 / 2");
  assert.equal(aiResearchChips(5, 5)[0]?.value, "3 / 5");
  assert.equal(aiResearchChips(6, 2)[1]?.value, "2");
  assert.equal(aiResearchChips(6, 2)[2]?.value, `2 / ${KEY_FACTS}`);
  assert.equal(aiResearchChips(6, 3)[2]?.value, `3 / ${KEY_FACTS}`);
  assert.equal(aiResearchChips(7, 1)[3]?.value, "0");
  assert.equal(aiResearchChips(7, 2)[3]?.value, "1");
  assert.equal(aiResearchChips(7, undefined)[0]?.value, "2 / 2");
});
