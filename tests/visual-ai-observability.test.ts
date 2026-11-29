import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-observability.ts";
import { aiObservabilityChips } from "../lib/visuals/ai-observability-chips.ts";
import { CHAT_SECONDS, INPUT_TOKENS, TOOL_SECONDS, TOTAL_SECONDS, formatTokens, inputTokensAt, slowestSpan, spanCount, spansAt, toolSecondsAt } from "../lib/visuals/ai-observability.ts";

test("the page's numbers: 35 s tool, 40 s total, input near 90,000", () => {
  assert.equal(TOOL_SECONDS, 35);
  assert.equal(TOTAL_SECONDS, 40);
  assert.equal(INPUT_TOKENS, 90000);
  assert.equal(TOOL_SECONDS + CHAT_SECONDS, TOTAL_SECONDS);
});

test("the aha: the tool span is the slowest and holds the time of all retries", () => {
  assert.equal(slowestSpan(), "tool");
  assert.ok(TOOL_SECONDS > CHAT_SECONDS);
});

test("spans appear in order: root, chat, tool", () => {
  assert.deepEqual(spansAt(0), ["root"]);
  assert.deepEqual(spansAt(1), ["root", "chat"]);
  assert.deepEqual(spansAt(3), ["root", "chat", "tool"]);
  let last = 0;
  for (let s = 0; s <= 6; s++) {
    assert.ok(spanCount(s) >= last);
    last = spanCount(s);
  }
});

test("tokens and tool time show when their step is reached", () => {
  assert.equal(inputTokensAt(1), 0);
  assert.equal(inputTokensAt(2), 90000);
  assert.equal(toolSecondsAt(2), 0);
  assert.equal(toolSecondsAt(3), 35);
  assert.equal(formatTokens(90000), "90,000");
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = aiObservabilityChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the text switch", () => {
  const off = aiObservabilityChips(6, false).find((c) => c.label.en === "Prompt text");
  const on = aiObservabilityChips(6, true).find((c) => c.label.en === "Prompt text");
  assert.equal(off?.value, "off");
  assert.equal(on?.value, "on");
  assert.equal(aiObservabilityChips(6, undefined).find((c) => c.label.en === "Prompt text")?.value, "off");
  assert.equal(aiObservabilityChips(6, false).length, 4);
  assert.equal(aiObservabilityChips(0, false)[0]?.value, "1");
  assert.equal(aiObservabilityChips(6, false)[0]?.value, "3");
  assert.equal(aiObservabilityChips(6, false)[1]?.value, "90,000");
  assert.equal(aiObservabilityChips(6, false)[2]?.value, "35 s");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-observability");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 45);
    assert.ok(((s.changed ?? [])?.length ?? 0) >= 1 && ((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok(((DEF.learn ?? [])?.length ?? 0) >= 3 && ((DEF.learn ?? [])?.length ?? 0) <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
});
