import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-monitoring-prometheus-scrape.ts";
import { monitoringPrometheusScrapeChips } from "../lib/visuals/monitoring-prometheus-scrape-chips.ts";
import {
  ALERT_FOR_S,
  BUCKETS,
  DOWN_FOR_S,
  INTERVAL_S,
  P90_S,
  SLOTS,
  TRAFFIC_RPS,
  aboveThreshold,
  alertView,
  answeredAt,
  clampFailing,
  counterAt,
  counterTotal,
  errorRatio,
  panelAt,
  rateAt,
  ratioPct,
  upNow,
  upSeries,
} from "../lib/visuals/monitoring-prometheus-scrape.ts";

const BN = /[\u0980-\u09FF]/;

test("the page's numbers: 5 s interval, 3 req/s, 15 s and 10 s waits, p90 0.275 s", () => {
  assert.equal(INTERVAL_S, 5);
  assert.equal(TRAFFIC_RPS, 3);
  assert.equal(ALERT_FOR_S, 15);
  assert.equal(DOWN_FOR_S, 10);
  assert.equal(P90_S, 0.275);
  assert.deepEqual(BUCKETS.map((b) => b.count), [8, 8, 8, 9, 9, 9]);
});

test("the counter only goes up while the rate stays 3 req/s", () => {
  for (let k = 2; k <= SLOTS; k++) {
    assert.ok(counterAt(k) > counterAt(k - 1));
    assert.equal(rateAt(k), 3);
  }
  for (let s = 1; s < 7; s++) assert.ok(counterTotal(s) >= counterTotal(s - 1));
  assert.equal(counterTotal(7), counterTotal(6) - 2 * TRAFFIC_RPS * INTERVAL_S);
  assert.equal(answeredAt(7), 4);
});

test("the aha: 2 failing of 3 is 67 %, and the ratio moves with the slider", () => {
  assert.equal(ratioPct(2), 67);
  assert.equal(ratioPct(0), 0);
  assert.equal(ratioPct(1), 33);
  assert.equal(ratioPct(3), 100);
  assert.equal(errorRatio(3), 1);
  assert.equal(aboveThreshold(0), false);
  assert.equal(aboveThreshold(1), true);
});

test("the slider value is clamped to 0 to 3", () => {
  assert.equal(clampFailing(9), 3);
  assert.equal(clampFailing(-4), 0);
  assert.equal(clampFailing(undefined), 2);
});

test("up is 1 while the scrape works and 0 after the app stops", () => {
  assert.equal(upNow(0), null);
  assert.equal(upNow(1), 1);
  assert.equal(upNow(6), 1);
  assert.equal(upNow(7), 0);
  assert.deepEqual(upSeries(7), [1, 1, 1, 1, 0, 0]);
});

test("the alert is pending, then firing, only above 20 %; AppDown fires at the end", () => {
  assert.equal(alertView(4, 2).state, "inactive");
  assert.equal(alertView(5, 2).state, "pending");
  assert.equal(alertView(6, 2).state, "firing");
  assert.equal(alertView(6, 0).state, "inactive");
  assert.deepEqual(alertView(7, 0), { name: "AppDown", state: "firing" });
  assert.equal(panelAt(3), "rate");
  assert.equal(panelAt(4), "histogram");
  assert.equal(panelAt(6), "ratio");
  assert.equal(panelAt(7), "up");
});

test("the chips exist on every step and for every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3]) {
      const chips = monitoringPrometheusScrapeChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider and the steps", () => {
  const ratio = (live: number) => monitoringPrometheusScrapeChips(5, live)[0]?.value;
  assert.equal(ratio(2), "67 %");
  assert.equal(ratio(0), "0 %");
  assert.equal(ratio(3), "100 %");
  assert.equal(monitoringPrometheusScrapeChips(6, 2)[3]?.value, "firing");
  assert.equal(monitoringPrometheusScrapeChips(6, 0)[3]?.value, "–");
  assert.equal(monitoringPrometheusScrapeChips(3, 2)[2]?.value, "3 req/s");
  assert.equal(monitoringPrometheusScrapeChips(4, 2)[3]?.value, "0.275 s");
  assert.equal(monitoringPrometheusScrapeChips(7, 2)[1]?.value, "0");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "monitoring-prometheus-scrape");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla, and learn steps are in range", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) {
    texts.push(l.text);
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const t of texts) assert.match(t.bn, BN);
});
