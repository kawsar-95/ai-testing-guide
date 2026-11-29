import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-harness-context-window.ts";
import { harnessContextWindowChips } from "../lib/visuals/harness-context-window-chips.ts";
import { OLD_TOTAL, SUMMARY_TOKENS, THRESHOLD_PCT, WINDOW_TOKENS, compacted, fmtTokens, freedAt, nearLimit, partsAt, ruleKept, totalAt, usedPct } from "../lib/visuals/harness-context-window.ts";

test("the window is 1M tokens and the total is the sum of the parts", () => {
  assert.equal(WINDOW_TOKENS, 1_000_000);
  for (let s = 0; s < 8; s++) {
    const p = partsAt(s);
    assert.equal(totalAt(s), p.system + p.claudeMd + p.summary + p.chat + p.tools);
  }
});

test("the window fills step by step and is near the limit at step 3", () => {
  assert.ok(usedPct(0) < usedPct(1) && usedPct(1) < usedPct(2) && usedPct(2) < usedPct(3));
  assert.equal(usedPct(3), THRESHOLD_PCT);
  assert.ok(nearLimit(3));
  assert.ok(!nearLimit(2));
  assert.ok(!nearLimit(4));
});

test("compaction swaps the old chat for a summary of 10% of its size", () => {
  assert.ok(!compacted(3) && compacted(4));
  assert.equal(SUMMARY_TOKENS, OLD_TOTAL / 10);
  assert.equal(partsAt(4).chat, 0);
  assert.equal(partsAt(4).tools, 0);
  assert.equal(partsAt(4).summary, SUMMARY_TOKENS);
  assert.ok(totalAt(4) < totalAt(3));
  assert.equal(usedPct(4), 11);
  assert.equal(freedAt(4), OLD_TOTAL - SUMMARY_TOKENS);
  assert.equal(freedAt(3), 0);
});

test("the aha: after compaction the rule is lost in the chat, kept in CLAUDE.md", () => {
  for (let s = 0; s < 4; s++) {
    assert.equal(ruleKept(s, false), true);
    assert.equal(ruleKept(s, true), true);
  }
  for (let s = 4; s < 8; s++) {
    assert.equal(ruleKept(s, false), false);
    assert.equal(ruleKept(s, true), true);
  }
});

test("token text is short", () => {
  assert.equal(fmtTokens(5000), "5k");
  assert.equal(fmtTokens(792000), "792k");
  assert.equal(fmtTokens(1_000_000), "1M");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "harness-context-window");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn) && bangla.test(DEF.recap.bn));
});

test("the chips follow the step and the rule switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = harnessContextWindowChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(harnessContextWindowChips(3, undefined)[0]?.value, "90 %");
  assert.equal(harnessContextWindowChips(3, false).length, 2);
  assert.equal(harnessContextWindowChips(5, false).length, 3);
  const value = (step: number, live: boolean, label: string) => harnessContextWindowChips(step, live).find((c) => c.label.en === label)?.value;
  assert.equal(value(5, false, "Rules kept"), "0 / 1");
  assert.equal(value(5, true, "Rules kept"), "1 / 1");
  assert.equal(value(5, true, "Tokens freed"), "792k");
  assert.equal(value(0, false, "Rules kept"), "1 / 1");
});
