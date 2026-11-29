import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-production-monitoring.ts";
import { aiProductionMonitoringChips } from "../lib/visuals/ai-production-monitoring-chips.ts";
import { alertFires, dailyCostUsd, daysShown, greenSignals, redAiSignals, thumbsDownMult, tokenDeltaPct, tokensK, evalCasesAdded } from "../lib/visuals/ai-production-monitoring.ts";

test("the aha: four service signals green while AI signals turn red", () => {
  assert.equal(greenSignals(), 4);
  assert.equal(redAiSignals(0), 0);
  assert.equal(redAiSignals(3), 3);
});

test("the page numbers: +40 % tokens, thumbs-down 3x, 30 eval cases", () => {
  assert.equal(tokenDeltaPct(2), 40);
  assert.equal(tokenDeltaPct(1), 0);
  assert.equal(thumbsDownMult(3), 3);
  assert.equal(thumbsDownMult(2), 1);
  assert.equal(evalCasesAdded(5), 30);
  assert.equal(evalCasesAdded(4), 0);
});

test("the bars: Tuesday is 40 % above Monday", () => {
  assert.equal(tokensK(1), tokensK(0) * 1.4);
  assert.equal(daysShown(0), 0);
  assert.equal(daysShown(1), 1);
  assert.equal(daysShown(2), 5);
});

test("the example cost grows with the tokens: $10 then $14", () => {
  assert.equal(dailyCostUsd(1), 10);
  assert.equal(dailyCostUsd(2), 14);
});

test("only an AI-view alert fires", () => {
  assert.equal(alertFires("service"), false);
  assert.equal(alertFires("ai"), true);
});

test("service chips show the page values on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "service"]) {
      const chips = aiProductionMonitoringChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      assert.equal(chips[0]?.value, "2.1 s");
      assert.equal(chips[1]?.value, "0.3 %");
      assert.equal(chips[2]?.value, "4 / 4");
    }
  }
  assert.equal(aiProductionMonitoringChips(6, "service")[3]?.value, "0");
});

test("AI chips follow the steps", () => {
  assert.equal(aiProductionMonitoringChips(0, "ai")[0]?.value, "+0 %");
  assert.equal(aiProductionMonitoringChips(2, "ai")[0]?.value, "+40 %");
  assert.equal(aiProductionMonitoringChips(3, "ai")[1]?.value, "3x");
  assert.equal(aiProductionMonitoringChips(3, "ai")[3]?.value, "$14");
  assert.equal(aiProductionMonitoringChips(5, "ai")[2]?.value, "+30");
  assert.equal(aiProductionMonitoringChips(6, "ai")[2]?.value, "1");
  for (let s = 0; s < DEF.steps.length; s++) {
    const chips = aiProductionMonitoringChips(s, "ai");
    assert.ok(chips.length >= 2 && chips.length <= 4);
    for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
  }
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-production-monitoring");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0 && s.title.en.split(/\s+/).length <= 5);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
