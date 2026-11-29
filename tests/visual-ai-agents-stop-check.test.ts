import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-agents-stop-check.ts";
import { aiAgentsStopCheckChips } from "../lib/visuals/ai-agents-stop-check-chips.ts";
import { BUDGET_CENTS, HOOK_CAP, MAX_TURNS_SLIDER, MIN_TURNS, money, neededTurns, sceneFor, simulate } from "../lib/visuals/ai-agents-stop-check.ts";

test("needed turns are the tool turns plus one final text turn", () => {
  assert.equal(neededTurns("run1"), 4);
});

test("the aha: a cap one turn too small ends with error_max_turns and no final answer", () => {
  const ok = simulate("run1", 4);
  const short = simulate("run1", 3);
  assert.equal(ok.exit, "success");
  assert.equal(ok.turns, 4);
  assert.equal(short.exit, "error_max_turns");
  assert.equal(short.turns, 3);
});

test("a run that never passes always ends at the turn cap", () => {
  for (let m = MIN_TURNS; m <= MAX_TURNS_SLIDER; m++) {
    const r = simulate("run2", m);
    assert.equal(r.exit, "error_max_turns");
    assert.equal(r.turns, m);
  }
});

test("spend can pass the budget by one response", () => {
  assert.equal(BUDGET_CENTS, 300);
  const r = simulate("run3", 20);
  assert.equal(r.exit, "error_max_budget_usd");
  assert.equal(r.turns, 4);
  assert.equal(r.cents, 320);
  assert.ok(r.cents > BUDGET_CENTS && r.cents - BUDGET_CENTS < 80);
  assert.equal(money(r.cents), "$3.20");
  assert.equal(simulate("run3", 3).exit, "error_max_turns");
});

test("the stop hook is capped at 8 continues and needs a final answer to run", () => {
  assert.equal(HOOK_CAP, 8);
  assert.equal(sceneFor(5, 20).hook, 1);
  assert.equal(sceneFor(6, 20).hookActive, true);
  assert.equal(sceneFor(7, 20).hook, 8);
  assert.equal(sceneFor(7, 20).exit, "success");
  assert.equal(sceneFor(7, 3).hookReached, false);
  assert.equal(sceneFor(7, 3).exit, "error_max_turns");
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, MIN_TURNS, 3, 4, 20, MAX_TURNS_SLIDER]) {
      const chips = aiAgentsStopCheckChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(aiAgentsStopCheckChips(1, 3)[0]?.value, "3 / 3");
  assert.equal(aiAgentsStopCheckChips(1, 3)[2]?.value, "error_max_turns");
  assert.equal(aiAgentsStopCheckChips(1, 4)[2]?.value, "success");
  assert.equal(aiAgentsStopCheckChips(1, undefined)[0]?.value, "4 / 20");
  assert.equal(aiAgentsStopCheckChips(4, 20)[1]?.value, "$3.20 / $3.00");
  assert.equal(aiAgentsStopCheckChips(7, 20)[3]?.value, "8 / 8");
});

test("step 0 shows nothing used yet", () => {
  const c = aiAgentsStopCheckChips(0, 12);
  assert.equal(c[0]?.value, "0 / 12");
  assert.equal(c[2]?.value, "—");
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-agents-stop-check");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...learn.map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
