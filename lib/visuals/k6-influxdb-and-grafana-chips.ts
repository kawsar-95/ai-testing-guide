import type { Chip } from "./chips.ts";
import { dataSourceStatus, pointsWritten, portsOpen, refreshSeconds, toChoice } from "./k6-influxdb-and-grafana.ts";

/** The live numbers of each step. `live` is the data source URL choice ("localhost" or "name"). */
export function k6InfluxdbAndGrafanaChips(step: number, live: unknown): readonly Chip[] {
  const choice = toChoice(live);
  const ports = portsOpen(step);
  const status = dataSourceStatus(step, choice);
  const refresh = refreshSeconds(step, choice);
  return [
    { label: { en: "Points written (example)", bn: "লেখা পয়েন্ট (উদাহরণ)" }, value: `${pointsWritten(step)}`, icon: "download" },
    { label: { en: "Open ports", bn: "খোলা পোর্ট" }, value: ports.length ? ports.join(" / ") : "–", icon: "server" },
    { label: { en: "Data source", bn: "ডেটা সোর্স" }, value: status === "none" ? "–" : status === "ok" ? "OK" : "error", icon: "globe" },
    { label: { en: "Graph refresh", bn: "গ্রাফ রিফ্রেশ" }, value: refresh === null ? "–" : `${refresh} s`, icon: "clock" },
  ];
}
