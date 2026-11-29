import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-voice-and-avatars-consent.ts";
import { voiceAndAvatarsConsentChips } from "../lib/visuals/voice-and-avatars-consent-chips.ts";
import { audioFiles, formatAt, GATE_TOTAL, gatesPassed, isBlocked, isPublished, reachedCount, unlabelledPublic } from "../lib/visuals/voice-and-avatars-consent.ts";

const LAST = DEF.steps.length - 1;

test("with consent all 3 checks pass and the clone is published at the last step", () => {
  assert.equal(GATE_TOTAL, 3);
  assert.equal(gatesPassed(LAST, true), 3);
  assert.equal(isPublished(LAST, true), true);
  assert.equal(audioFiles(LAST, true), 1);
});

test("the aha: without consent no audio is ever made and nothing is published", () => {
  for (let s = 0; s <= LAST; s++) {
    assert.equal(audioFiles(s, false), 0);
    assert.equal(isPublished(s, false), false);
    assert.ok(reachedCount(s, false) <= 3);
  }
  assert.equal(gatesPassed(LAST, false), 1);
  assert.equal(isBlocked(2, false), true);
  assert.equal(isBlocked(1, false), false);
  assert.equal(isBlocked(2, true), false);
});

test("consent on: checks grow one by one and audio starts after the consent check", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((s) => gatesPassed(s, true)), [0, 1, 2, 2, 2, 3, 3]);
  assert.equal(audioFiles(2, true), 0);
  assert.equal(audioFiles(3, true), 1);
});

test("the default format is mp3 and it is chosen at step 4", () => {
  assert.equal(formatAt(3, true), null);
  assert.equal(formatAt(4, true), "mp3");
  assert.equal(formatAt(4, false), null);
});

test("no public output is ever without the AI label", () => {
  for (const consent of [true, false]) for (let s = 0; s <= LAST; s++) assert.equal(unlabelledPublic(s, consent), 0);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "voice-and-avatars-consent");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(t.en && /[\u0980-\u09FF]/.test(t.bn), t.en);
});

test("the chips follow the consent switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = voiceAndAvatarsConsentChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(voiceAndAvatarsConsentChips(LAST, undefined)[0]?.value, "3 / 3");
  assert.equal(voiceAndAvatarsConsentChips(LAST, true)[0]?.value, "3 / 3");
  assert.equal(voiceAndAvatarsConsentChips(LAST, false)[0]?.value, "1 / 3");
  assert.equal(voiceAndAvatarsConsentChips(LAST, false)[1]?.value, "0");
  assert.equal(voiceAndAvatarsConsentChips(LAST, true)[1]?.value, "1");
  assert.equal(voiceAndAvatarsConsentChips(4, true)[2]?.value, "mp3");
  assert.equal(voiceAndAvatarsConsentChips(LAST, true).length, 4);
  assert.equal(voiceAndAvatarsConsentChips(LAST, false).length, 2);
});
