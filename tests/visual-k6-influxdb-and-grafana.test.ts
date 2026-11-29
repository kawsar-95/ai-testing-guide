import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-influxdb-and-grafana.ts";
import { k6InfluxdbAndGrafanaChips } from "../lib/visuals/k6-influxdb-and-grafana-chips.ts";
import {
  METRICS,
  RUN_SECONDS,
  SERIES,
  SERIES_LENGTH,
  UI_PORT,
  WRITE_PORT,
  dataSourceStatus,
  graphPoints,
  grafanaReachesInflux,
  pointsWritten,
  portsOpen,
  refreshSeconds,
  secondsWritten,
  toChoice,
  urlText,
} from "../lib/visuals/k6-influxdb-and-grafana.ts";

test("the aha: only the container name reaches InfluxDB from inside Grafana", () => {
  assert.equal(grafanaReachesInflux("name"), true);
  assert.equal(grafanaReachesInflux("localhost"), false);
  assert.equal(urlText("name"), "influxdb:8086");
  assert.equal(urlText("localhost"), "localhost:8086");
});

test("page ports are 8086 for InfluxDB and 3000 for Grafana", () => {
  assert.equal(WRITE_PORT, 8086);
  assert.equal(UI_PORT, 3000);
  assert.deepEqual(portsOpen(0), []);
  assert.deepEqual(portsOpen(1), [8086]);
  assert.deepEqual(portsOpen(3), [8086, 3000]);
});

test("example points = metrics x seconds, growing then flat", () => {
  assert.equal(pointsWritten(7), METRICS * RUN_SECONDS);
  assert.equal(pointsWritten(0), 0);
  let last = 0;
  for (let s = 0; s <= 7; s++) {
    assert.ok(pointsWritten(s) >= last);
    last = pointsWritten(s);
  }
  assert.equal(secondsWritten(2), 10);
});

test("the data source test and the graph follow the URL", () => {
  assert.equal(dataSourceStatus(3, "name"), "none");
  assert.equal(dataSourceStatus(4, "name"), "ok");
  assert.equal(dataSourceStatus(4, "localhost"), "error");
  assert.equal(graphPoints(5, "localhost"), 0);
  assert.ok(graphPoints(5, "name") > 0);
  assert.equal(graphPoints(6, "name"), SERIES_LENGTH);
  assert.equal(refreshSeconds(5, "name"), 5);
  assert.equal(refreshSeconds(5, "localhost"), null);
  for (const s of Object.values(SERIES)) assert.equal(s.length, SERIES_LENGTH);
});

test("toChoice defaults to the working URL", () => {
  assert.equal(toChoice(undefined), "name");
  assert.equal(toChoice("localhost"), "localhost");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-influxdb-and-grafana");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "name", "localhost"]) {
      const chips = k6InfluxdbAndGrafanaChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips change with the URL choice", () => {
  const good = k6InfluxdbAndGrafanaChips(5, "name");
  const bad = k6InfluxdbAndGrafanaChips(5, "localhost");
  assert.equal(good[2]?.value, "OK");
  assert.equal(bad[2]?.value, "error");
  assert.equal(good[3]?.value, "5 s");
  assert.equal(bad[3]?.value, "–");
  assert.equal(good[0]?.value, "225");
  assert.equal(k6InfluxdbAndGrafanaChips(1, undefined)[1]?.value, "8086");
});
