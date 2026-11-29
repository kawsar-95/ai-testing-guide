import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-procedural-memory.ts";
import { proceduralMemoryChips } from "../lib/visuals/procedural-memory-chips.ts";
import { avgTokens, checklistLoads, effectivePlace, isRelease, parseLive, releaseSessions, CHECKLIST_TOKENS, RULES_TOKENS, SESSIONS } from "../lib/visuals/procedural-memory.ts";

test("the aha: in CLAUDE.md every session carries the checklist, in a skill only release sessions do", () => {
  assert.equal(avgTokens(6, "claude", 30), RULES_TOKENS + CHECKLIST_TOKENS);
  assert.equal(avgTokens(6, "skill", 30), RULES_TOKENS + CHECKLIST_TOKENS * 0.3);
  assert.equal(checklistLoads(6, "claude", 30), SESSIONS);
  assert.equal(checklistLoads(6, "skill", 30), 3);
  assert.ok(avgTokens(6, "skill", 30) < avgTokens(6, "claude", 30));
});

test("edges of the slider: 0% loads never, 100% equals CLAUDE.md", () => {
  assert.equal(avgTokens(6, "skill", 0), RULES_TOKENS);
  assert.equal(avgTokens(6, "skill", 100), avgTokens(6, "claude", 100));
  assert.equal(releaseSessions(0), 0);
  assert.equal(releaseSessions(100), SESSIONS);
});

test("release sessions are counted exactly for every share", () => {
  for (let pct = 0; pct <= 100; pct += 10) {
    let n = 0;
    for (let i = 0; i < SESSIONS; i++) if (isRelease(i, pct)) n++;
    assert.equal(n, releaseSessions(pct));
  }
});

test("before step 5 the checklist is always in CLAUDE.md", () => {
  assert.equal(effectivePlace(4, "skill"), "claude");
  assert.equal(effectivePlace(5, "skill"), "skill");
  assert.equal(avgTokens(3, "skill", 30), RULES_TOKENS);
  assert.equal(avgTokens(4, "skill", 30), RULES_TOKENS + CHECKLIST_TOKENS);
});

test("parseLive falls back to defaults", () => {
  assert.deepEqual(parseLive(undefined), { place: "skill", pct: 30 });
  assert.deepEqual(parseLive({ place: "claude", pct: 50 }), { place: "claude", pct: 50 });
  assert.equal(parseLive({ pct: 500 }).pct, 100);
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const place of ["claude", "skill"] as const) {
      for (let pct = 0; pct <= 100; pct += 10) {
        const chips = proceduralMemoryChips(s, { place, pct });
        assert.ok(chips.length >= 2 && chips.length <= 4);
        for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
      }
    }
    assert.ok(proceduralMemoryChips(s, undefined).length >= 2);
  }
});

test("the chip values follow the controls", () => {
  assert.equal(proceduralMemoryChips(1, undefined)[0]?.value, "300");
  assert.equal(proceduralMemoryChips(6, { place: "claude", pct: 30 })[0]?.value, "1500");
  assert.equal(proceduralMemoryChips(6, { place: "skill", pct: 30 })[0]?.value, "660");
  assert.equal(proceduralMemoryChips(6, { place: "skill", pct: 30 })[1]?.value, "3 / 10");
  assert.equal(proceduralMemoryChips(6, { place: "skill", pct: 30 })[2]?.value, "3 / 10");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "procedural-memory");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});
