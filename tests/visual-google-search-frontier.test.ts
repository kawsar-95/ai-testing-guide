import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-google-search-frontier.ts";
import { googleSearchFrontierChips } from "../lib/visuals/google-search-frontier-chips.ts";
import { clampDelay, crawlRate, DELAY_MAX, DELAY_MIN, heapTop, hostDelays, HOSTS, nextIn, PAGES_TARGET, QUEUE_SIZES, SELECT_WEIGHTS, singleRate } from "../lib/visuals/google-search-frontier.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("the page's size estimate: 200 million sites x 50 pages = 10 billion", () => {
  assert.equal(PAGES_TARGET, 10_000_000_000);
});

test("the aha: with a 5 s delay 3 hosts crawl 0.6 pages/s, one host alone 0.2", () => {
  assert.equal(HOSTS, 3);
  assert.equal(crawlRate(3, 5), 0.6);
  assert.equal(singleRate(5), 0.2);
  assert.ok(crawlRate(3, 5) > singleRate(5));
});

test("rate = hosts / delay, and a longer delay lowers it", () => {
  for (let d = DELAY_MIN; d <= DELAY_MAX; d++) {
    assert.ok(Math.abs(crawlRate(3, d) - HOSTS / d) < 0.006);
    if (d > DELAY_MIN) assert.ok(crawlRate(3, d) <= crawlRate(3, d - 1));
  }
  assert.equal(clampDelay(99), DELAY_MAX);
  assert.equal(clampDelay("x"), 5);
});

test("after the 429 the a.com delay doubles, b.org is next, and the rate stays above one host", () => {
  assert.deepEqual(hostDelays(6, 5), [5, 5, 5]);
  assert.deepEqual(hostDelays(7, 5), [10, 5, 5]);
  assert.equal(heapTop(4), 0);
  assert.equal(heapTop(7), 1);
  assert.equal(nextIn(7, 6)[0], 12);
  assert.equal(crawlRate(7, 5), 0.5);
  assert.ok(crawlRate(7, 5) > singleRate(5));
});

test("the selector favors high and the queue sizes are ordered", () => {
  assert.ok(SELECT_WEIGHTS.high > SELECT_WEIGHTS.med && SELECT_WEIGHTS.med > SELECT_WEIGHTS.low);
  assert.equal(SELECT_WEIGHTS.high + SELECT_WEIGHTS.med + SELECT_WEIGHTS.low, 10);
  assert.ok(QUEUE_SIZES.high >= QUEUE_SIZES.low);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "google-search-frontier");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.split(/\s+/).length <= 60, s.title.en);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(BANGLA.test(t.bn), t.en);
});

test("chips exist on every step and follow the slider", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, DELAY_MIN, 5, DELAY_MAX]) {
      const chips = googleSearchFrontierChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(googleSearchFrontierChips(0, undefined)[0]?.value, "5 s");
  assert.equal(googleSearchFrontierChips(0, 5)[1]?.value, "10 B");
  assert.equal(googleSearchFrontierChips(4, 5)[1]?.value, "0.6 /s");
  assert.equal(googleSearchFrontierChips(4, 5)[2]?.value, "0.2 /s");
  assert.equal(googleSearchFrontierChips(4, 10)[1]?.value, "0.3 /s");
  assert.equal(googleSearchFrontierChips(7, 5).length, 4);
  assert.equal(googleSearchFrontierChips(7, 5)[3]?.value, "10 s");
});
