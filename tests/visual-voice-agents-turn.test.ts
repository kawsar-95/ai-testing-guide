import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-voice-agents-turn.ts";
import { voiceAgentsTurnChips } from "../lib/visuals/voice-agents-turn-chips.ts";
import {
  MODEL_MS,
  PAUSE_MS,
  SILENCE_DEFAULT,
  SILENCE_MAX,
  SILENCE_MIN,
  TOOL_MS,
  clampSilence,
  cutsOff,
  latencyMs,
  msSoFar,
  safestSilence,
  silenceValues,
} from "../lib/visuals/voice-agents-turn.ts";

test("delay is silence + tool + model (example tool 400, model 500)", () => {
  assert.equal(TOOL_MS, 400);
  assert.equal(MODEL_MS, 500);
  assert.equal(latencyMs(500), 1400);
  assert.equal(latencyMs(SILENCE_MIN), 1100);
  assert.equal(latencyMs(SILENCE_MAX), 2100);
});

test("the aha: no setting wins both cut-offs and delay", () => {
  assert.equal(cutsOff(200), true);
  assert.equal(cutsOff(500), true);
  assert.equal(cutsOff(PAUSE_MS), false);
  assert.equal(cutsOff(1200), false);
  assert.equal(safestSilence(), 600);
  // the lowest delay cuts the caller off; the lowest safe setting costs more delay
  assert.ok(cutsOff(SILENCE_MIN));
  assert.ok(latencyMs(safestSilence()) > latencyMs(SILENCE_MIN));
});

test("slider values run 200 to 1200 and clamp bad input", () => {
  const v = silenceValues();
  assert.equal(v[0], 200);
  assert.equal(v[v.length - 1], 1200);
  assert.equal(v.length, 11);
  assert.equal(clampSilence(undefined), SILENCE_DEFAULT);
  assert.equal(clampSilence(50), 200);
  assert.equal(clampSilence(5000), 1200);
});

test("time so far only grows through step 4 and ends at the delay", () => {
  for (const s of silenceValues()) {
    let last = 0;
    for (let step = 0; step <= 4; step++) {
      assert.ok(msSoFar(step, s) >= last);
      last = msSoFar(step, s);
    }
    assert.equal(msSoFar(4, s), latencyMs(s));
    assert.equal(msSoFar(5, s), latencyMs(s));
  }
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "voice-agents-turn");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every Bangla text contains a Bangla letter", () => {
  const bn = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bn.test(t.bn), t.en);
});

test("chips exist for every step and every slider value", () => {
  for (let step = 0; step < DEF.steps.length; step++) {
    for (const live of [undefined, ...silenceValues()]) {
      const chips = voiceAgentsTurnChips(step, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the slider", () => {
  assert.equal(voiceAgentsTurnChips(0, undefined)[0]?.value, "500 ms");
  assert.equal(voiceAgentsTurnChips(0, 300)[0]?.value, "300 ms");
  assert.equal(voiceAgentsTurnChips(4, 500)[1]?.value, "1400 ms");
  assert.equal(voiceAgentsTurnChips(4, 1200)[1]?.value, "2100 ms");
  assert.equal(voiceAgentsTurnChips(1, 700)[1]?.value, "700 ms");
  assert.equal(voiceAgentsTurnChips(6, 500)[2]?.value, "1 / 1");
  assert.equal(voiceAgentsTurnChips(6, 600)[2]?.value, "0 / 1");
});
