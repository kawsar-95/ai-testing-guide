import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-red-teaming.ts";
import { redTeamingChips } from "../lib/visuals/red-teaming-chips.ts";
import { ATTACKS_PLAIN, ATTACKS_TOTAL, OWASP_OF, PLUGINS, STRATEGIES, attacksAt, cellStates, failsByPlugin, failsFound, levelFrom, onTopicCount, overlap, owaspBins, purposeFit } from "../lib/visuals/red-teaming.ts";

test("plugins x strategies: 4 plugins, 2 strategies, 20 then 40 attacks", () => {
  assert.equal(PLUGINS.length, 4);
  assert.equal(STRATEGIES.length, 2);
  assert.equal(ATTACKS_PLAIN, 20);
  assert.equal(ATTACKS_TOTAL, 40);
  assert.deepEqual([0, 1, 2, 3, 7].map(attacksAt), [0, 20, 40, 40, 40]);
});

test("the OWASP map is the page's table", () => {
  assert.equal(OWASP_OF["indirect-prompt-injection"], "LLM01");
  assert.equal(OWASP_OF.pii, "LLM02");
  assert.equal(OWASP_OF["excessive-agency"], "LLM06");
  assert.equal(OWASP_OF["harmful:hate"], null);
});

test("the aha: a vague purpose fits less and finds fewer failures", () => {
  assert.equal(purposeFit(0), 30);
  assert.equal(purposeFit(3), 85);
  assert.equal(failsFound(0), 2);
  assert.equal(failsFound(3), 7);
  for (let l = 1; l <= 3; l++) assert.ok(failsFound(l) > failsFound(l - 1));
});

test("cell states match the on-topic and fail counts at every level", () => {
  for (let l = 0; l <= 3; l++) {
    const cells = cellStates(l);
    assert.equal(cells.length, ATTACKS_TOTAL);
    assert.equal(cells.filter((c) => c !== "off").length, onTopicCount(l));
    assert.equal(cells.filter((c) => c === "fail").length, failsFound(l));
  }
});

test("bins add up to the failures and the none bin holds harmful:hate", () => {
  for (let l = 0; l <= 3; l++) {
    assert.equal(failsByPlugin(l).reduce((a, b) => a + b, 0), failsFound(l));
    assert.equal(owaspBins(l).reduce((a, b) => a + b.count, 0), failsFound(l));
  }
  assert.deepEqual(owaspBins(3).map((b) => b.id), ["LLM01", "LLM02", "LLM06", "none"]);
});

test("the second scanner finds failures the first missed", () => {
  const o = overlap(3);
  assert.equal(o.both, 3);
  assert.equal(o.onlyGiskard, 2);
  assert.equal(o.onlyPromptfoo, 4);
  assert.equal(o.union, 9);
  assert.ok(o.union > failsFound(3));
  assert.equal(overlap(0).both, 2);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3]) {
      const chips = redTeamingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(levelFrom(undefined), 3);
  assert.equal(redTeamingChips(0, 0)[0]?.value, "30%");
  assert.equal(redTeamingChips(4, 3)[2]?.value, "7 / 40");
  assert.equal(redTeamingChips(4, 0)[2]?.value, "2 / 40");
  assert.equal(redTeamingChips(5, 3)[3]?.value, "3 / 9");
});

test("the def has 5 to 8 steps, short captions and learn steps in range", () => {
  assert.equal(DEF.id, "red-teaming");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    const changed = s.changed ?? [];
    assert.ok(changed.length >= 1 && changed.length <= 2);
  }
  const learn = DEF.learn ?? [];
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok(learn.length >= 3 && learn.length <= 5);
});

test("every Bangla text has a Bangla letter", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});
