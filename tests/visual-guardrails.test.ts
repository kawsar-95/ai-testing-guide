import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-guardrails.ts";
import { guardrailsChips } from "../lib/visuals/guardrails-chips.ts";
import { ALL_ON, attackPos, attackWins, flagged, formatBp, layersFromMask, layersOn, maskOf, reachBp, unseenBp } from "../lib/visuals/guardrails.ts";

test("the aha: all four layers leave 0.6 % (example numbers), one layer leaves a real chance", () => {
  const all = layersFromMask(ALL_ON);
  assert.equal(layersOn(all), 4);
  assert.equal(reachBp(all), 120);
  assert.equal(unseenBp(all), 60);
  assert.equal(formatBp(unseenBp(all)), "0.6 %");
  assert.equal(formatBp(reachBp(layersFromMask(1))), "30 %");
  assert.equal(formatBp(reachBp(layersFromMask(0))), "100 %");
});

test("more layers on never raises the chance of the attack winning", () => {
  for (let m = 0; m <= ALL_ON; m++) {
    for (let bit = 0; bit < 4; bit++) {
      if (m & (1 << bit)) continue;
      const more = layersFromMask(m | (1 << bit));
      const less = layersFromMask(m);
      assert.ok(unseenBp(more) <= unseenBp(less));
      assert.ok(reachBp(more) <= reachBp(less));
    }
  }
});

test("the attack wins only when no blocking layer is on; monitoring alone does not stop it", () => {
  assert.equal(attackWins(layersFromMask(0)), true);
  assert.equal(attackWins(layersFromMask(8)), true);
  assert.equal(attackWins(layersFromMask(ALL_ON)), false);
  assert.equal(attackWins(layersFromMask(4)), false);
});

test("the mask round trips and a bad live value means all on", () => {
  for (let m = 0; m <= ALL_ON; m++) assert.equal(maskOf(layersFromMask(m)), m);
  assert.equal(maskOf(layersFromMask(undefined)), ALL_ON);
  assert.equal(maskOf(layersFromMask("x")), ALL_ON);
});

test("the attack is stopped at the wall of its step, and passes when that layer is off", () => {
  const all = layersFromMask(ALL_ON);
  assert.deepEqual(attackPos(0, all), { pos: 0, blockedAt: null });
  assert.deepEqual(attackPos(1, all), { pos: 1, blockedAt: 0 });
  assert.deepEqual(attackPos(2, all), { pos: 2, blockedAt: null });
  assert.deepEqual(attackPos(3, all), { pos: 2, blockedAt: 1 });
  assert.deepEqual(attackPos(5, all), { pos: 3, blockedAt: 2 });
  assert.deepEqual(attackPos(3, layersFromMask(ALL_ON & ~2)), { pos: 4, blockedAt: null });
  assert.deepEqual(attackPos(7, layersFromMask(0)), { pos: 4, blockedAt: null });
  assert.deepEqual(attackPos(7, layersFromMask(4)), { pos: 3, blockedAt: 2 });
});

test("monitoring flags the run from step 6 only when it is on", () => {
  assert.equal(flagged(5, layersFromMask(ALL_ON)), false);
  assert.equal(flagged(6, layersFromMask(ALL_ON)), true);
  assert.equal(flagged(6, layersFromMask(7)), false);
});

test("the guardrails def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "guardrails");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.changed && s.changed.length >= 1 && s.changed.length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
  assert.ok(DEF.steps.some((s) => /example numbers/.test(s.body.en)));
});

test("every text has Bangla, and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(t.en && bangla.test(t.bn), t.en);
  assert.ok(DEF.learn && DEF.learn.length >= 3 && DEF.learn.length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips follow the layer toggles on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let live = 0; live <= ALL_ON; live++) {
      const chips = guardrailsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
  assert.equal(guardrailsChips(0, undefined)[0]?.value, "4 / 4");
  assert.equal(guardrailsChips(7, ALL_ON)[1]?.value, "1.2 %");
  assert.equal(guardrailsChips(7, ALL_ON)[2]?.value, "0.6 %");
  assert.equal(guardrailsChips(7, 0)[0]?.value, "0 / 4");
  assert.equal(guardrailsChips(7, 0)[2]?.value, "100 %");
});
