import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-agent-orchestration.ts";
import { agentOrchestrationChips } from "../lib/visuals/agent-orchestration-chips.ts";
import { BUDGET_CALLS, KIND_BY_STEP, callCount, callsFor, canParallel, edgesFor, kindAt, totalSeconds, windowText } from "../lib/visuals/agent-orchestration.ts";

test("the aha: the same 3 calls take 6 s one by one and 2 s at the same time", () => {
  assert.equal(callCount("chain", false), 3);
  assert.equal(totalSeconds("chain", false), 6);
  assert.equal(callCount("parallel", true), 3);
  assert.equal(totalSeconds("parallel", true), 2);
  assert.equal(totalSeconds("parallel", false), 6);
});

test("routing runs 2 calls, one branch only", () => {
  assert.equal(callCount("routing", false), 2);
  assert.equal(totalSeconds("routing", false), 4);
  const skipped = edgesFor("routing").filter((e) => e.state === "skip");
  assert.equal(skipped.length, 2);
});

test("orchestrator-workers: 5 calls, 6 s together, 10 s one by one", () => {
  assert.equal(callCount("orchestrator", true), 5);
  assert.equal(totalSeconds("orchestrator", true), 6);
  assert.equal(totalSeconds("orchestrator", false), 10);
});

test("evaluator passes on round 2, the budget stops a loop at 8 calls", () => {
  assert.equal(callCount("evaluator", false), 4);
  assert.equal(totalSeconds("evaluator", false), 8);
  assert.equal(callCount("budget", false), BUDGET_CALLS);
  assert.equal(totalSeconds("budget", false), 16);
});

test("calls never overlap inside one node, and only two patterns can run in parallel", () => {
  for (const kind of KIND_BY_STEP) {
    for (const parallel of [false, true]) {
      const calls = callsFor(kind, parallel);
      for (const a of calls) for (const b of calls) if (a !== b && a.node === b.node) assert.ok(a.end <= b.start || b.end <= a.start);
    }
    if (!canParallel(kind)) assert.equal(totalSeconds(kind, true), totalSeconds(kind, false));
  }
});

test("window text is short and language neutral", () => {
  assert.equal(windowText([]), null);
  assert.equal(windowText(callsFor("chain", false).slice(1, 2)), "2–4 s");
  assert.equal(windowText(callsFor("budget", false).filter((c) => c.node === "A")), "4 × 2 s");
});

test("the chips exist for every step and follow the switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = agentOrchestrationChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(agentOrchestrationChips(3, false)[1]?.value, "6 s");
  assert.equal(agentOrchestrationChips(3, true)[1]?.value, "2 s");
  assert.equal(agentOrchestrationChips(3, undefined)[1]?.value, "6 s");
  assert.equal(agentOrchestrationChips(6, false)[0]?.value, "8 / 8");
  assert.equal(agentOrchestrationChips(4, true)[2]?.value, "≈ 15×");
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "agent-orchestration");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, KIND_BY_STEP.length);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  for (const s of DEF.steps) assert.match(s.body.bn, /[\u0980-\u09FF]/);
  assert.equal(kindAt(99), "budget");
});
