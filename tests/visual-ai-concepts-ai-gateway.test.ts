import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-concepts-ai-gateway.ts";
import { aiConceptsAiGatewayChips } from "../lib/visuals/ai-concepts-ai-gateway-chips.ts";
import {
  APP_COUNT, CASES, LAST_STEP, aigStep, appState, appsAffected, budgetLeftCents, checksDone, effectiveCase, parseCase, served,
} from "../lib/visuals/ai-concepts-ai-gateway.ts";

test("the aha: a provider outage hits 0 apps, a gateway outage hits all 3", () => {
  for (let s = 0; s < LAST_STEP; s++) {
    assert.equal(appsAffected(s, "a-down"), 0);
    assert.equal(appsAffected(s, "a-up"), 0);
  }
  assert.equal(appsAffected(LAST_STEP, "a-down"), APP_COUNT);
  assert.equal(appsAffected(3, "gateway-down"), 3);
  assert.equal(appsAffected(0, "gateway-down"), 0);
});

test("cf-aig-step is 0 for the first model and 1 for the fallback", () => {
  assert.equal(aigStep(4, "a-up"), 0);
  assert.equal(aigStep(4, "a-down"), null);
  assert.equal(aigStep(5, "a-down"), 1);
  assert.equal(served(6, "a-down"), "B");
  assert.equal(served(6, "a-up"), "A");
  assert.equal(aigStep(6, "gateway-down"), null);
});

test("the last step forces the gateway down; default case is provider A down", () => {
  assert.equal(effectiveCase(LAST_STEP, "a-up"), "gateway-down");
  assert.equal(effectiveCase(2, "a-up"), "a-up");
  assert.equal(parseCase(undefined), "a-down");
  assert.equal(parseCase("junk"), "a-down");
});

test("checks grow to five and stop at zero when the gateway is down", () => {
  let last = 0;
  for (let s = 0; s <= 6; s++) {
    const n = checksDone(s, "a-down");
    assert.ok(n >= last);
    last = n;
  }
  assert.equal(checksDone(6, "a-down"), 5);
  assert.equal(checksDone(6, "gateway-down"), 0);
});

test("budget drops once the request is logged, not when the gateway is down", () => {
  assert.equal(budgetLeftCents(5, "a-down"), 3760);
  assert.equal(budgetLeftCents(6, "a-down"), 3756);
  assert.equal(budgetLeftCents(6, "gateway-down"), 3760);
  assert.equal(appState(6, "a-down"), "ok");
  assert.equal(appState(6, "gateway-down"), "fail");
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...CASES]) {
      const chips = aiConceptsAiGatewayChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the case", () => {
  assert.equal(aiConceptsAiGatewayChips(6, "a-down")[0]?.value, "$37.56");
  assert.equal(aiConceptsAiGatewayChips(2, "a-down")[1]?.value, "13 / 60");
  assert.equal(aiConceptsAiGatewayChips(5, "a-down")[2]?.value, "1");
  assert.equal(aiConceptsAiGatewayChips(5, "a-up")[2]?.value, "0");
  assert.equal(aiConceptsAiGatewayChips(3, "gateway-down")[3]?.value, "3 / 3");
  assert.equal(aiConceptsAiGatewayChips(7, "a-up")[3]?.value, "3 / 3");
});

test("DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-concepts-ai-gateway");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
});
