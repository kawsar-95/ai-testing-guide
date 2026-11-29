import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-spotify-play-bitrate.ts";
import { spotifyPlayBitrateChips } from "../lib/visuals/spotify-play-bitrate-chips.ts";
import { BITRATES, BUFFER_MAX, DEFAULT_SPEED, MAX_SPEED, MIN_SPEED, SPEED_STEP, bufferAt, chunkKB, pickBitrate, sceneFor, stayBuffer } from "../lib/visuals/spotify-play-bitrate.ts";

const SPEEDS: number[] = [];
for (let v = MIN_SPEED; v <= MAX_SPEED; v += SPEED_STEP) SPEEDS.push(v);

test("the bitrates are the page's 320, 128 and 64 kbps", () => {
  assert.deepEqual([...BITRATES], [320, 128, 64]);
});

test("the app picks the highest bitrate that fits, with 64 kbps as the floor", () => {
  assert.equal(pickBitrate(400), 320);
  assert.equal(pickBitrate(320), 320);
  assert.equal(pickBitrate(200), 128);
  assert.equal(pickBitrate(100), 64);
  assert.equal(pickBitrate(30), 64);
});

test("chunk size is bitrate x seconds / 8", () => {
  assert.equal(chunkKB(320), 160);
  assert.equal(chunkKB(128), 64);
  assert.equal(chunkKB(64), 32);
});

test("the aha: at 100 kbps the buffer survives with the switch and stalls without it", () => {
  assert.equal(bufferAt(4, 100), 20);
  assert.equal(bufferAt(5, 100), 9.7);
  assert.equal(bufferAt(6, 100), 18.1);
  assert.equal(stayBuffer(100), 0);
  assert.equal(sceneFor(6, 100).rebuffer, false);
});

test("below 64 kbps even the lowest bitrate cannot save the buffer", () => {
  assert.equal(sceneFor(6, 30).bitrate, 64);
  assert.equal(sceneFor(6, 30).buffer, 0);
  assert.equal(sceneFor(6, 30).rebuffer, true);
});

test("a fast network never drains the buffer and stays at 320 kbps", () => {
  const s = sceneFor(6, 400);
  assert.equal(s.bitrate, 320);
  assert.ok(s.buffer >= 20 && s.buffer <= BUFFER_MAX);
  assert.equal(s.rebuffer, false);
});

test("the signed URL is held from step 2 and expired at step 7", () => {
  assert.equal(sceneFor(1, DEFAULT_SPEED).url, "none");
  assert.equal(sceneFor(2, DEFAULT_SPEED).url, "signed");
  assert.equal(sceneFor(6, DEFAULT_SPEED).url, "signed");
  assert.equal(sceneFor(7, DEFAULT_SPEED).url, "expired");
});

test("the def has 5 to 8 steps with the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "spotify-play-bitrate");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every slider value, and follow the slider", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...SPEEDS]) {
      const chips = spotifyPlayBitrateChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(spotifyPlayBitrateChips(6, 100)[0]?.value, "100 kbps");
  assert.equal(spotifyPlayBitrateChips(6, 100)[1]?.value, "64 kbps");
  assert.equal(spotifyPlayBitrateChips(6, 100)[2]?.value, "18.1 s");
  assert.equal(spotifyPlayBitrateChips(6, 100)[3]?.value, "32 KB");
  assert.equal(spotifyPlayBitrateChips(6, 200)[1]?.value, "128 kbps");
  assert.equal(spotifyPlayBitrateChips(0, undefined)[1]?.value, "320 kbps");
});
