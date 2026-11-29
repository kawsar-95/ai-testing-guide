import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-skills-context-engineering.ts";
import { aiSkillsContextEngineeringChips } from "../lib/visuals/ai-skills-context-engineering-chips.ts";
import {
  CLAUDE_TOKENS,
  DOCS_DEFAULT,
  IMPORT_TOKENS,
  MESSAGES_TOKENS,
  SYSTEM_TOKENS,
  TOOLS_TOKENS,
  TRIM_PCT,
  WINDOW_TOKENS,
  accuracy,
  accuracyAt,
  freeTokens,
  partsFor,
  tokensOf,
  usedPct,
  usedTokens,
} from "../lib/visuals/ai-skills-context-engineering.ts";

const LIVES = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

test("used is the sum of the parts and free is the rest of the window", () => {
  for (let s = 0; s <= 7; s++) {
    for (const d of LIVES) {
      const sum = partsFor(s, d).reduce((a, p) => a + p.tokens, 0);
      assert.equal(usedTokens(s, d), sum);
      assert.equal(freeTokens(s, d), WINDOW_TOKENS - sum);
      assert.ok(sum <= WINDOW_TOKENS);
    }
  }
  assert.equal(usedTokens(0, 70), 0);
});

test("the parts load in the page's order: system and tools, CLAUDE.md, messages, documents", () => {
  assert.deepEqual(partsFor(1, 70).map((p) => p.id), ["system", "tools"]);
  assert.deepEqual(partsFor(2, 70).map((p) => p.id), ["system", "tools", "claude"]);
  assert.deepEqual(partsFor(4, 70).map((p) => p.id), ["system", "tools", "claude", "messages", "docs"]);
  assert.equal(usedTokens(3, 70), SYSTEM_TOKENS + TOOLS_TOKENS + CLAUDE_TOKENS + MESSAGES_TOKENS);
});

test("the aha: a stuffed window is less accurate than a trimmed one", () => {
  assert.ok(accuracy(5, 100) < accuracy(5, 40));
  assert.ok(accuracy(5, DOCS_DEFAULT) < 70);
  assert.ok(accuracy(6, DOCS_DEFAULT) > accuracy(5, DOCS_DEFAULT));
  assert.equal(tokensOf("docs", 6, 100), (TRIM_PCT / 100) * WINDOW_TOKENS);
  assert.ok(accuracyAt(100) < accuracyAt(40));
});

test("a nearly full window leaves little free space", () => {
  assert.ok(usedPct(5, 100) >= 99);
  assert.ok(freeTokens(5, 100) >= 0);
});

test("an @ import adds its own size", () => {
  assert.equal(tokensOf("import", 7, 70), IMPORT_TOKENS);
  assert.equal(usedTokens(7, 70) - usedTokens(6, 70), IMPORT_TOKENS);
  assert.equal(tokensOf("import", 6, 70), 0);
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...LIVES]) {
      const chips = aiSkillsContextEngineeringChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  const low = aiSkillsContextEngineeringChips(5, 40);
  const high = aiSkillsContextEngineeringChips(5, 100);
  assert.equal(low[0]?.value, `${usedPct(5, 40)}%`);
  assert.equal(high[0]?.value, `${usedPct(5, 100)}%`);
  assert.notEqual(low[2]?.value, high[2]?.value);
  assert.equal(aiSkillsContextEngineeringChips(0, undefined)[0]?.value, "0%");
  assert.equal(aiSkillsContextEngineeringChips(7, 70)[3]?.value, "+30k");
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "ai-skills-context-engineering");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    const n = (s.changed ?? [])?.length ?? 0;
    assert.ok(n >= 1 && n <= 2);
  }
});

test("learn steps are in range and every bn text has Bangla letters", () => {
  const learn = DEF.learn ?? [];
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok(learn.length >= 3 && learn.length <= 5);
  const texts = [DEF.title, DEF.promise, DEF.recap, ...learn.map((l) => l.text), ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)])];
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});
