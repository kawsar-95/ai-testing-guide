import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-url-shortener-click.ts";
import { urlShortenerClickChips } from "../lib/visuals/url-shortener-click-chips.ts";
import {
  activeLinks,
  clampHit,
  codeSpace,
  dbReads,
  EXAMPLE_CODE,
  flows,
  fmtRate,
  linkRates,
  linksShown,
  movingLinks,
  READS_PER_S,
  reachedLayers,
  RATIO,
} from "../lib/visuals/url-shortener-click.ts";

test("62^7 is 3,521,614,606,208 codes, and the example code has 7 characters", () => {
  assert.equal(codeSpace(7), 3_521_614_606_208);
  assert.equal(EXAMPLE_CODE.length, 7);
  assert.ok(codeSpace(8) > codeSpace(7));
});

test("the page's numbers: 100k reads a second, 100 reads for each write", () => {
  assert.equal(READS_PER_S, 100_000);
  assert.equal(RATIO.reads / RATIO.writes, 100);
});

test("the aha: 10k reads reach the database at 90%, 1k at 99%, all at 0%", () => {
  assert.equal(dbReads(90), 10_000);
  assert.equal(dbReads(99), 1_000);
  assert.equal(dbReads(0), 100_000);
  assert.equal(dbReads(undefined), 10_000);
});

test("the layers cascade: each layer's incoming is the one before minus its answers", () => {
  for (let hit = 0; hit <= 99; hit++) {
    const f = flows(hit);
    assert.equal(f.cdn.incoming, READS_PER_S);
    assert.equal(f.proxy.incoming, f.cdn.incoming - f.cdn.answers);
    assert.equal(f.cache.incoming, f.proxy.incoming - f.proxy.answers);
    assert.equal(f.db, f.cache.incoming - f.cache.answers);
    assert.equal(f.cdn.answers + f.proxy.answers + f.cache.answers + f.db, READS_PER_S);
    const rates = linkRates(hit);
    assert.ok(rates[0] >= rates[1] && rates[1] >= rates[2] && rates[2] >= rates[3]);
  }
  assert.equal(clampHit(500), 99);
  assert.equal(clampHit(-5), 0);
  assert.equal(fmtRate(37_300), "37.3k");
  assert.equal(fmtRate(900), "900");
});

test("the click reaches more layers as the steps go on", () => {
  let last = 0;
  for (let s = 0; s < DEF.steps.length; s++) {
    assert.ok(reachedLayers(s) >= last);
    last = reachedLayers(s);
    assert.ok(linksShown(s) >= activeLinks(s));
  }
  assert.equal(reachedLayers(5), 4);
  assert.deepEqual(movingLinks(6), [0, 1, 2, 3]);
});

test("the def has 5 to 8 steps with the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "url-shortener-click");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters in bn", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(/[\u0980-\u09FF]/.test(t.bn), t.en);
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 50, 90, 99]) {
      const chips = urlShortenerClickChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(urlShortenerClickChips(5, 90)[1]?.value, "10k /s");
  assert.equal(urlShortenerClickChips(5, 99)[1]?.value, "1k /s");
  assert.equal(urlShortenerClickChips(5, 0)[1]?.value, "100k /s");
  assert.equal(urlShortenerClickChips(5, undefined)[0]?.value, "90%");
});

test("chips add the step's own number: codes, record size, reads in, TTL", () => {
  assert.equal(urlShortenerClickChips(0, 90)[2]?.value, "3.52e12");
  assert.equal(urlShortenerClickChips(1, 90)[2]?.value, "2.5 KB");
  assert.equal(urlShortenerClickChips(3, 90)[2]?.value, "100k /s");
  assert.equal(urlShortenerClickChips(7, 90)[3]?.value, "86400 s");
});
