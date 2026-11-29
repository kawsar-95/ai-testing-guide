import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-agents-guardrails.ts";
import { aiAgentsGuardrailsChips } from "../lib/visuals/ai-agents-guardrails-chips.ts";
import { CAP_CENTS, allowedCount, blockedBy, blockedCount, capHit, decide, overCapCents, pausedCount, spendCents, usd, LAST_RESPONSE_CENTS } from "../lib/visuals/ai-agents-guardrails.ts";

test("deny wins: the force push is blocked by a deny rule with or without a broad allow", () => {
  for (const broad of [true, false]) {
    const d = decide("force", broad);
    assert.equal(d.outcome, "blocked");
    assert.equal(d.by, "deny");
    assert.equal(d.gate, "rules");
  }
});

test("npm test runs and deploy pauses, whatever the allow rule", () => {
  for (const broad of [true, false]) {
    assert.equal(decide("test", broad).outcome, "run");
    assert.equal(decide("deploy", broad).outcome, "paused");
  }
});

test("the aha: with a broad allow the sandbox still refuses the host; without it the rules do", () => {
  assert.deepEqual(decide("host", true), { outcome: "blocked", gate: "sandbox", by: "sandbox" });
  assert.deepEqual(decide("host", false), { outcome: "blocked", gate: "rules", by: "no-allow" });
  assert.equal(blockedBy(6, true, "sandbox"), 1);
  assert.equal(blockedBy(6, false, "sandbox"), 0);
  assert.equal(blockedCount(6, true), blockedCount(6, false));
});

test("final counts: 1 allowed, 2 blocked, 1 paused", () => {
  assert.equal(allowedCount(6, true), 1);
  assert.equal(blockedCount(6, true), 2);
  assert.equal(pausedCount(6, true), 1);
  assert.equal(allowedCount(0, true), 0);
});

test("spend grows, and the last response passes the cap by less than one response", () => {
  let last = 0;
  for (let s = 0; s <= 6; s++) {
    assert.ok(spendCents(s) >= last);
    last = spendCents(s);
  }
  assert.equal(spendCents(5), 220);
  assert.equal(spendCents(6), 310);
  assert.equal(capHit(5), false);
  assert.equal(capHit(6), true);
  assert.equal(overCapCents(6), 10);
  assert.ok(overCapCents(6) <= LAST_RESPONSE_CENTS);
  assert.equal(usd(CAP_CENTS), "$3.00");
});

test("chips exist for every step and every switch value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = aiAgentsGuardrailsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the switch", () => {
  assert.equal(aiAgentsGuardrailsChips(6, true)[2]?.value, "1");
  assert.equal(aiAgentsGuardrailsChips(6, false)[2]?.value, "0");
  assert.equal(aiAgentsGuardrailsChips(6, undefined)[2]?.value, "1");
  assert.equal(aiAgentsGuardrailsChips(6, true)[3]?.value, "$3.10 / $3.00");
  assert.equal(aiAgentsGuardrailsChips(0, true)[3]?.value, "$0.00 / $3.00");
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "ai-agents-guardrails");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    assert.ok((s.changed?.length ?? 0) <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn?.length ?? 0) >= 3 && (DEF.learn?.length ?? 0) <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
});
