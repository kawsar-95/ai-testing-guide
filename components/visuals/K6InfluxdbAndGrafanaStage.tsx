"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_URL,
  NETWORK,
  REFRESH_S,
  SERIES,
  UI_PORT,
  WRITE_PORT,
  dataSourceStatus,
  graphPoints,
  grafanaReachesInflux,
  pointsWritten,
  urlText,
  type UrlChoice,
} from "@/lib/visuals/k6-influxdb-and-grafana";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const K6 = { x: 110, y: 160, w: 52 };
const INFLUX = { x: 400, y: 160, w: 58 };
const GRAFANA = { x: 690, y: 160, w: 52 };
const LAPTOP = { x: 690, y: 410 };

// The dashboard card at the bottom left.
const CARD = { x: 70, y: 305, w: 500, h: 165 };
const CHART = { x0: 95, x1: 545, y0: 350, y1: 452 };

type Text = { en: string; bn: string };

function line(values: readonly number[], count: number, box: { x0: number; x1: number; y0: number; y1: number }): string {
  const last = Math.max(1, values.length - 1);
  return values
    .slice(0, count)
    .map((v, i) => {
      const x = Math.round((box.x0 + (i * (box.x1 - box.x0)) / last) * 100) / 100;
      const y = Math.round((box.y1 - (v / 100) * (box.y1 - box.y0)) * 100) / 100;
      return `${x},${y}`;
    })
    .join(" ");
}

function cardMessage(step: number, choice: UrlChoice): Text {
  if (step === 0) return { en: "end-of-run summary only", bn: "শুধু শেষে সারসংক্ষেপ" };
  if (step < 3) return { en: "Grafana is not running yet", bn: "Grafana এখনো চালু হয়নি" };
  if (step === 3) return { en: "no data source yet", bn: "এখনো ডেটা সোর্স নেই" };
  const status = dataSourceStatus(step, choice);
  if (step === 4) return status === "ok" ? { en: "Save & test: OK", bn: "Save & test: ঠিক আছে" } : { en: "Save & test: error", bn: "Save & test: ত্রুটি" };
  return { en: "No data · Grafana can't reach InfluxDB", bn: "ডেটা নেই · Grafana InfluxDB-তে পৌঁছায় না" };
}

/** k6 writes into InfluxDB, Grafana reads it, and the data source URL decides if a graph appears. */
export function K6InfluxdbAndGrafanaStage({ step, reduced, onLive }: StageProps) {
  const [choice, setChoice] = useState<UrlChoice>(DEFAULT_URL);
  const ok = grafanaReachesInflux(choice);
  const status = dataSourceStatus(step, choice);
  const points = graphPoints(step, choice);
  const written = pointsWritten(step);
  const url = urlText(choice);

  const grafanaUp = step >= 3;
  const querying = step >= 4;
  const writing = step >= 2;
  const broken = querying && !ok;
  const showLoop = querying && (broken || step === 7);

  const label = useBn(
    `k6 writes to InfluxDB on port ${WRITE_PORT}, Grafana reads it on port ${UI_PORT}, data source ${url}`,
    `k6 port ${WRITE_PORT}-এ InfluxDB-তে লেখে, Grafana port ${UI_PORT}-এ তা পড়ে, ডেটা সোর্স ${url}`,
  );
  const group = useBn("Grafana data source URL", "Grafana ডেটা সোর্সের URL");
  const localhostLabel = useBn(`URL localhost:${WRITE_PORT}`, `ঠিকানা localhost:${WRITE_PORT}`);
  const nameLabel = useBn(`URL influxdb:${WRITE_PORT}`, `ঠিকানা influxdb:${WRITE_PORT}`);

  // Links, all straight.
  const writeA = [K6.x + K6.w + 10, K6.y] as const;
  const writeB = [INFLUX.x - INFLUX.w - 10, INFLUX.y] as const;
  const queryA = [GRAFANA.x - GRAFANA.w - 10, GRAFANA.y] as const;
  const queryB = [INFLUX.x + INFLUX.w + 10, INFLUX.y] as const;
  const webA = [GRAFANA.x, GRAFANA.y + 72] as const;
  const webB = [LAPTOP.x, LAPTOP.y - 76] as const;
  const writePath = linkPath(writeA, writeB, 0);
  const queryPath = linkPath(queryA, queryB, 0);
  const webPath = linkPath(webA, webB, 0);
  const webState = step < 3 ? "idle" : step >= 5 && ok ? "response" : "request";
  const mid = (a: readonly [number, number], b: readonly [number, number]): readonly [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const writeMid = mid(writeA, writeB);
  const queryMid = mid(queryA, queryB);
  const webMid = mid(webA, webB);

  const message = cardMessage(step, choice);
  const cardTitle = step >= 5 ? { en: "Dashboard · Last 5 minutes · refresh 5s", bn: "ড্যাশবোর্ড · Last 5 minutes · refresh 5s" } : { en: "Dashboard", bn: "ড্যাশবোর্ড" };
  const miniNames = ["http_reqs", "iteration_duration", "http_req_duration"] as const;
  const miniW = 140;
  const miniGap = 15;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* The Docker network around the two containers. */}
        {step >= 1 ? <rect x={290} y={40} width={482} height={222} rx={18} fill="#fffaf2" fillOpacity={0.55} stroke="#46413b" strokeWidth={2} strokeDasharray="7 6" /> : null}
        {step >= 1 ? <Pill x={370} y={40} en={`network ${NETWORK}`} bn={`নেটওয়ার্ক ${NETWORK}`} tone="green" /> : null}

        <Tile x={K6.x} y={K6.y + K6.w * 0.75} w={K6.w * 1.55} active={step === 0 || step === 2} />
        <Tile x={INFLUX.x} y={INFLUX.y + INFLUX.w * 0.75} w={INFLUX.w * 1.55} active={step === 1 || step === 2} />
        <Tile x={GRAFANA.x} y={GRAFANA.y + GRAFANA.w * 0.75} w={GRAFANA.w * 1.55} active={step >= 3 && step <= 5} />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step >= 3} />

        {/* The dashboard card. */}
        <rect x={CARD.x + 2} y={CARD.y + 3} width={CARD.w} height={CARD.h} rx={12} fill="#1d1b18" opacity={0.18} />
        <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={12} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
        <text x={CARD.x + 18} y={CARD.y + 24} fontSize={12} fontWeight={800} fill="#1d1b18">
          <SvgT en={cardTitle.en} bn={cardTitle.bn} />
        </text>
        {points === 0 ? (
          <g>
            <rect x={90} y={338} width={460} height={120} rx={8} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="5 6" />
            <text x={320} y={403} textAnchor="middle" fontSize={13} fontWeight={700} fill={broken && step >= 4 ? "#a8503a" : "#34302b"}>
              {broken && step >= 4 ? "✗ " : status === "ok" && step === 4 ? "✓ " : ""}
              <SvgT en={message.en} bn={message.bn} />
            </text>
          </g>
        ) : step === 5 ? (
          <g>
            <path d={`M${CHART.x0} ${CHART.y0}V${CHART.y1}H${CHART.x1}`} fill="none" stroke="#c6bbac" strokeWidth={1.5} />
            <polyline points={line(SERIES.http_reqs, points, CHART)} fill="none" stroke="#4f9a58" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
            <polyline points={line(SERIES.iteration_duration, points, CHART)} fill="none" stroke="#d0683a" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
            <text x={CHART.x1} y={CHART.y0 - 6} textAnchor="end" fontSize={11} fontWeight={700} fill="#34302b">
              <SvgT en="http_reqs · iteration_duration" bn="http_reqs · iteration_duration" />
            </text>
          </g>
        ) : (
          <g>
            {miniNames.map((name, i) => {
              const bx = 88 + i * (miniW + miniGap);
              const box = { x0: bx + 12, x1: bx + miniW - 12, y0: 382, y1: 446 };
              return (
                <g key={name}>
                  <rect x={bx} y={340} width={miniW} height={118} rx={8} fill="#f4ece0" stroke="#46413b" strokeWidth={1.5} />
                  <text x={bx + miniW / 2} y={358} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1d1b18">
                    <SvgT en={name} bn={name} />
                  </text>
                  <polyline points={line(SERIES[name], points, box)} fill="none" stroke={i === 1 ? "#d0683a" : "#4f9a58"} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                </g>
              );
            })}
          </g>
        )}

        {/* Links. */}
        <Link id="k6g-link-write" from={writeA} to={writeB} state={writing ? "request" : "idle"} bend={0} />
        {!reduced && writing ? <Traveller path={writePath} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={writeMid[0]} y={writeMid[1] - 22} en="write" bn="লেখা" />

        <Link id="k6g-link-query" from={queryA} to={queryB} state={querying && ok ? "request" : "idle"} bend={0} />
        {!reduced && querying && ok ? <Traveller path={queryPath} colour="#d0683a" /> : null}
        {querying ? <Pill className="dts-hop" x={queryMid[0]} y={queryMid[1] - 22} en={broken ? "can't reach" : step >= 5 ? `query · ${REFRESH_S} s` : "query"} bn={broken ? "পৌঁছানো যায় না" : step >= 5 ? `কোয়েরি · ${REFRESH_S} s` : "কোয়েরি"} tone={broken ? "paper" : "green"} /> : null}
        {querying ? (
          <text x={queryMid[0]} y={queryMid[1] + 28} textAnchor="middle" fontSize={24} fontWeight={800} fill={broken ? "#d0683a" : "#4f9a58"}>
            {broken ? "✗" : "✓"}
          </text>
        ) : null}

        <Link id="k6g-link-web" from={webA} to={webB} state={webState} bend={0} />
        {!reduced && step >= 3 ? <Traveller path={webPath} reverse={webState === "response"} colour={webState === "response" ? "#4f9a58" : "#d0683a"} /> : null}
        {step >= 3 ? <Pill className="dts-hop" x={webMid[0]} y={webMid[1]} en={step >= 5 && ok ? "dashboard" : `open :${UI_PORT}`} bn={step >= 5 && ok ? "ড্যাশবোর্ড" : `খুলুন :${UI_PORT}`} tone={step >= 5 && ok ? "green" : "paper"} /> : null}

        {/* localhost inside the Grafana container is Grafana itself. */}
        {showLoop ? (
          <path d="M744 132C772 112 772 208 744 188" fill="none" stroke={broken ? "#d0683a" : "#c6bbac"} strokeWidth={broken ? 3 : 2} strokeDasharray={broken ? undefined : "5 6"} strokeLinecap="round" markerEnd={`url(#dts-arrow-${broken ? "rust" : "faint"})`} />
        ) : null}

        {/* Objects. */}
        <IsoCube x={K6.x} y={K6.y} w={K6.w} tone="blue" icon="play" active={step === 0 || step === 2} lines={[<SvgT key="a" en="k6" bn="k6" />, <SvgT key="b" en="your machine" bn="আপনার মেশিন" />]} />
        <Pill className="dts-hop" x={K6.x} y={K6.y + K6.w * 1.155 + 22} en={writing ? "--out influxdb" : "summary at the end"} bn={writing ? "--out influxdb" : "শেষে সারসংক্ষেপ"} />

        <IsoCube x={INFLUX.x} y={INFLUX.y} w={INFLUX.w} tone="violet" icon="db" dim={step < 1} active={step === 1 || step === 2} lines={[<SvgT key="a" en="InfluxDB" bn="InfluxDB" />, <SvgT key="b" en={`:${WRITE_PORT}`} bn={`:${WRITE_PORT}`} />]} />
        {step === 1 ? <Pill className="dts-hop" x={INFLUX.x} y={INFLUX.y - INFLUX.w * 1.155 - 18} en="influxdb:1.13" bn="influxdb:1.13" /> : null}
        {writing ? <Pill className="dts-hop" x={INFLUX.x} y={INFLUX.y - INFLUX.w * 1.155 - 18} en={`db k6 · ${written} pts`} bn={`ডেটাবেস k6 · ${written}`} tone="green" /> : null}

        <IsoCube x={GRAFANA.x} y={GRAFANA.y} w={GRAFANA.w} tone="yellow" icon="level" dim={!grafanaUp} active={step >= 3 && step <= 5} lines={[<SvgT key="a" en="Grafana" bn="Grafana" />, <SvgT key="b" en={`:${UI_PORT}`} bn={`:${UI_PORT}`} />]} />
        {querying ? <Pill className="dts-hop" x={GRAFANA.x} y={GRAFANA.y - GRAFANA.w * 1.155 - 18} en={`url ${url}`} bn={`ঠিকানা ${url}`} tone={ok ? "green" : "paper"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step >= 3} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · browser" bn="আপনি · ব্রাউজার" tone="green" />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={choice === "localhost"}
          aria-label={localhostLabel}
          onClick={() => {
            setChoice("localhost");
            onLive("localhost");
          }}
        >
          <T en={`URL localhost:${WRITE_PORT}`} bn={`ঠিকানা localhost:${WRITE_PORT}`} />
        </button>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={choice === "name"}
          aria-label={nameLabel}
          onClick={() => {
            setChoice("name");
            onLive("name");
          }}
        >
          <T en={`URL influxdb:${WRITE_PORT}`} bn={`ঠিকানা influxdb:${WRITE_PORT}`} />
        </button>
      </div>
    </div>
  );
}
