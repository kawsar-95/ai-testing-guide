import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-youtube.ts";
import { youtubeChips } from "../lib/visuals/youtube-chips.ts";
import { CHUNKS, DROP_MBPS, partStates, partsDone, pickIndex, pickRung, RUNGS, speedFor, SPEEDS, START_MBPS, versionsMade } from "../lib/visuals/youtube.ts";

test("parts = ceil(size / part size): 450 MB in 100 MB parts is 5 parts", () => {
  assert.equal(CHUNKS, 5);
  assert.equal(partStates(0).length, CHUNKS);
});

test("one failed part is sent again alone; the others stay", () => {
  const s2 = partStates(2);
  assert.equal(s2.filter((s) => s === "failed").length, 1);
  assert.equal(partsDone(2), CHUNKS - 1);
  assert.equal(partsDone(3), CHUNKS);
});

test("the player picks the highest rung that fits; the lowest if none fits", () => {
  assert.equal(pickRung(10).name, "1080p");
  assert.equal(pickRung(8).name, "1080p");
  assert.equal(pickRung(50).name, "4K");
  assert.equal(pickRung(5).name, "720p");
  assert.equal(pickRung(0.3).name, "240p");
  assert.equal(pickRung(1).name, "360p");
});

test("the aha: a slower network picks a lower rung, never fewer than one", () => {
  let last = -1;
  for (const s of SPEEDS) {
    const i = pickIndex(s);
    assert.ok(i >= last);
    assert.ok(RUNGS[i]!.mbps <= s || i === 0);
    last = i;
  }
  assert.ok(pickIndex(DROP_MBPS) < pickIndex(START_MBPS));
});

test("the network drops at step 6 until the reader moves the slider", () => {
  assert.equal(speedFor(5, undefined), START_MBPS);
  assert.equal(speedFor(6, undefined), DROP_MBPS);
  assert.equal(speedFor(6, 50), 50);
  assert.equal(speedFor(5, 123), START_MBPS);
});

test("the versions exist from step 3 and there are 6", () => {
  assert.equal(RUNGS.length, 6);
  assert.equal(versionsMade(2), 0);
  assert.equal(versionsMade(4), 6);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "youtube");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn points are in step range and every text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
});

test("the chips follow every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...SPEEDS]) {
      const chips = youtubeChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(youtubeChips(5, 10)[0]?.value, "1080p");
  assert.equal(youtubeChips(5, 10)[1]?.value, "10 Mbps");
  assert.equal(youtubeChips(6, undefined)[0]?.value, "360p");
  assert.equal(youtubeChips(6, 0.3)[0]?.value, "240p");
  assert.equal(youtubeChips(6, 50)[0]?.value, "4K");
  assert.equal(youtubeChips(5, 10)[2]?.value, "< 500 ms");
  assert.equal(youtubeChips(2, undefined)[0]?.value, "4 / 5");
  assert.equal(youtubeChips(7, undefined)[0]?.value, "0 / 5");
});
