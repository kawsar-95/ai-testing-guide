import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-workflow-automation-funnel.ts";
import { workflowAutomationFunnelChips } from "../lib/visuals/workflow-automation-funnel-chips.ts";
import {
  EVENTS,
  alerts,
  alertsSoFar,
  commentsPosted,
  droppedByFilter,
  eventAt,
  eventsAtNode,
  eventsIn,
  failedRuns,
  looksQuiet,
  passedFilter,
  reachedNode,
} from "../lib/visuals/workflow-automation-funnel.ts";

test("the example: 5 events in, 3 pass the filter, 1 fails, 2 comments", () => {
  assert.equal(eventsIn(), 5);
  assert.equal(passedFilter(), 3);
  assert.equal(droppedByFilter(), 2);
  assert.equal(failedRuns(), 1);
  assert.equal(commentsPosted(), 2);
  assert.equal(EVENTS.length, 5);
});

test("the aha: a failed run gives an alert only with an error workflow", () => {
  assert.equal(alerts(false), 0);
  assert.equal(alerts(true), 1);
  assert.equal(alertsSoFar(6, false), 0);
  assert.equal(alertsSoFar(6, true), 1);
  assert.equal(alertsSoFar(5, true), 0);
});

test("without an error workflow the failed event vanishes and it looks quiet", () => {
  assert.equal(looksQuiet(6, false), true);
  assert.equal(looksQuiet(6, true), false);
  assert.equal(looksQuiet(4, false), false);
  assert.equal(eventAt(2, 6, false).state, "lost");
  assert.equal(eventAt(2, 6, true).state, "alerted");
  assert.equal(eventsAtNode(2, 6, false).length, 0);
  assert.equal(eventsAtNode(2, 6, true).length, 1);
});

test("the dots move down the flow", () => {
  assert.equal(eventsAtNode(0, 0, false).length, 5);
  assert.equal(eventsAtNode(1, 1, false).length, 5);
  assert.equal(eventsAtNode(3, 4, false).length, 2);
  assert.equal(eventsAtNode(4, 5, false).length, 2);
  assert.equal(reachedNode(0), 0);
  assert.equal(reachedNode(6), 4);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "workflow-automation-funnel");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and recap exists", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok(DEF.recap.en && DEF.recap.bn);
});

test("every def text has Bangla letters in bn", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.match(t.bn, bangla);
});

test("chips exist for every step and both switch values", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = workflowAutomationFunnelChips(s, live);
      assert.ok(chips.length >= 2 || s === 0);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the error workflow switch", () => {
  const off = workflowAutomationFunnelChips(6, false);
  const on = workflowAutomationFunnelChips(6, true);
  assert.equal(off.find((c) => c.label.en === "Alerts / failed")?.value, "0 / 1");
  assert.equal(on.find((c) => c.label.en === "Alerts / failed")?.value, "1 / 1");
  assert.equal(on.find((c) => c.label.en === "Comments")?.value, "2");
  assert.equal(workflowAutomationFunnelChips(1, undefined).find((c) => c.label.en === "Passed filter")?.value, "3 / 5");
  assert.equal(workflowAutomationFunnelChips(0, undefined)[0]?.value, "5");
});
