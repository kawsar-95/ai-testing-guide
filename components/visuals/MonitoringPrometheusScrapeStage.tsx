"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  ALERT_FOR_S,
  BUCKETS,
  DEFAULT_FAILING,
  DOWN_FOR_S,
  HIST_TOTAL,
  INTERVAL_S,
  P90_BUCKET,
  P90_S,
  SLOTS,
  THRESHOLD_PCT,
  TRAFFIC_RPS,
  alertView,
  answeredAt,
  clampFailing,
  counterAt,
  counterTotal,
  errorRatio,
  panelAt,
  rateAt,
  ratioPct,
  samplesAt,
  upNow,
  upSeries,
  aboveThreshold,
} from "@/lib/visuals/monitoring-prometheus-scrape";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const r2 = (n: number): number => Math.round(n * 100) / 100;

const APP = { x: 120, y: 150, w: 50 };
const PROM = { x: 400, y: 150, w: 62 };
const AM = { x: 680, y: 150, w: 54 };

/** Chart panels: frame, baseline and slot geometry. */
const FRAME_Y = 276;
const FRAME_W = 340;
const FRAME_H = 208;
const BASE = 452;
const MAX_H = 108;
const PANEL_A_X = 40;
const PANEL_B_X = 420;
const SLOT_W = r2((FRAME_W - 20) / SLOTS);
const BAR_W = 30;

const INK = "#1d1b18";
const EDGE = "#46413b";
const RUST = "#d0683a";
const GREEN = "#4f9a58";
const BLUE = "#7fa9d6";
const PAPER = "#fffaf2";

const slotCx = (panelX: number, i: number): number => r2(panelX + 10 + SLOT_W * i + SLOT_W / 2);

type BarProps = { cx: number; h: number; fill: string; label: string; reduced: boolean };

/** One bar with its value above it. A height of 0 is drawn as a short stub so it stays visible. */
function Bar({ cx, h, fill, label, reduced }: BarProps) {
  const height = Math.max(h, 4);
  const style = reduced ? undefined : { transition: "fill 300ms ease" };
  return (
    <g>
      <rect x={r2(cx - BAR_W / 2)} y={r2(BASE - height)} width={BAR_W} height={r2(height)} rx={4} fill={fill} stroke={EDGE} strokeWidth={1.5} style={style} />
      <text x={cx} y={r2(BASE - height - 5)} textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>
        {label}
      </text>
    </g>
  );
}

/** A slot that has no value yet. */
function Stub({ cx }: { cx: number }) {
  return <rect x={r2(cx - BAR_W / 2)} y={BASE - 18} width={BAR_W} height={18} rx={4} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 4" />;
}

function Axis({ cx, text }: { cx: number; text: string }) {
  return (
    <text x={cx} y={BASE + 16} textAnchor="middle" fontSize="10.5" fill="#34302b">
      <SvgT en={text} bn={text} />
    </text>
  );
}

function Frame({ x, dashed }: { x: number; dashed?: boolean }) {
  return <rect x={x} y={FRAME_Y} width={FRAME_W} height={FRAME_H} rx={14} fill={PAPER} fillOpacity={dashed ? 0.4 : 0.85} stroke={dashed ? "#c6bbac" : EDGE} strokeWidth={dashed ? 1.5 : 2} strokeDasharray={dashed ? "5 6" : undefined} />;
}

function PanelTitle({ x, en, bn }: { x: number; en: string; bn: string }) {
  return (
    <text x={r2(x + 14)} y={FRAME_Y + 22} fontSize="12" fontWeight="800" fill={INK}>
      <SvgT en={en} bn={bn} />
    </text>
  );
}

const ALERT_TONE: Record<"inactive" | "pending" | "firing", Tone> = { inactive: "blue", pending: "violet", firing: "yellow" };

/** The app, Prometheus and Alertmanager, and the bars of the counter, the rate, the error ratio and up. */
export function MonitoringPrometheusScrapeStage({ step, reduced, onLive }: StageProps) {
  const [failingRaw, setFailing] = useState(DEFAULT_FAILING);
  const failing = clampFailing(failingRaw);
  const samples = samplesAt(step);
  const answered = answeredAt(step);
  const up = upNow(step);
  const ups = upSeries(step);
  const panel = panelAt(step);
  const alert = alertView(step, failing);
  const stopped = step >= 7;
  const scraping = step >= 1 && !stopped;
  const pct = ratioPct(failing);
  const above = aboveThreshold(failing);
  const ratio = errorRatio(failing);
  const total = counterTotal(step);

  const label = useBn(
    `Prometheus scrapes an app: counter ${total}, up ${up === null ? "none" : up}, error ratio ${pct} %, alert ${alert.state}`,
    `Prometheus একটা অ্যাপ স্ক্রেপ করে: counter ${total}, up ${up === null ? "নেই" : up}, error ratio ${pct} %, অ্যালার্ট ${alert.state}`,
  );
  const group = useBn("Failing requests", "ব্যর্থ অনুরোধ");
  const sliderLabel = useBn("Failing requests among each 3", "প্রতি 3টি অনুরোধে ব্যর্থ");

  const a1: readonly [number, number] = [PROM.x - PROM.w - 10, PROM.y];
  const b1: readonly [number, number] = [APP.x + APP.w + 10, APP.y];
  const a2: readonly [number, number] = [PROM.x + PROM.w + 10, PROM.y];
  const b2: readonly [number, number] = [AM.x - AM.w - 10, AM.y];
  const scrapePath = linkPath(a1, b1, 0);
  const alertPath = linkPath(a2, b2, 0);
  const scrapeState = step === 0 ? "idle" : stopped ? "skipped" : "request";
  const alertLinkState = alert.state === "firing" ? "request" : "idle";
  const midScrape = r2((a1[0] + b1[0]) / 2);
  const midAlert = r2((a2[0] + b2[0]) / 2);

  const appH = r2(APP.w * 1.155);
  const promH = r2(PROM.w * 1.155);
  const amH = r2(AM.w * 1.155);

  const alertPill =
    alert.name === null
      ? null
      : stopped
        ? { en: `AppDown · ${DOWN_FOR_S} s`, bn: `AppDown · ${DOWN_FOR_S} s` }
        : alert.state === "pending"
          ? { en: `pending · ${ALERT_FOR_S} s`, bn: `অপেক্ষা · ${ALERT_FOR_S} s` }
          : alert.state === "firing"
            ? { en: "firing", bn: "firing" }
            : { en: `below ${THRESHOLD_PCT} %`, bn: `${THRESHOLD_PCT} %-এর নিচে` };

  const stateWord = {
    inactive: { en: "inactive", bn: "নিষ্ক্রিয়" },
    pending: { en: "pending", bn: "অপেক্ষায়" },
    firing: { en: "firing", bn: "firing" },
  }[alert.state];

  /** What Prometheus says under its cube: the number of the step. */
  const promNote =
    panel === "rate"
      ? { en: `rate ${TRAFFIC_RPS} req/s`, bn: `রেট ${TRAFFIC_RPS} req/s` }
      : panel === "histogram"
        ? { en: `p90 = ${P90_S} s`, bn: `p90 = ${P90_S} s` }
        : panel === "ratio"
          ? { en: `error ratio ${pct} %`, bn: `এরর অনুপাত ${pct} %` }
          : panel === "up"
            ? { en: "no new samples", bn: "নতুন sample নেই" }
            : null;

  const thresholdY = r2(BASE - MAX_H * (THRESHOLD_PCT / 100));
  const transition = reduced ? undefined : { transition: "opacity 300ms ease" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={APP.x} y={r2(APP.y + APP.w * 0.75)} w={r2(APP.w * 1.55)} active={step === 0 || stopped} />
        <Tile x={PROM.x} y={r2(PROM.y + PROM.w * 0.75)} w={r2(PROM.w * 1.55)} active={scraping} />
        <Tile x={AM.x} y={r2(AM.y + AM.w * 0.75)} w={r2(AM.w * 1.55)} active={alert.state === "firing"} />

        <Link id="mps-link-scrape" from={a1} to={b1} state={scrapeState} bend={0} />
        <Link id="mps-link-alert" from={a2} to={b2} state={alertLinkState} bend={0} />
        {!reduced && scraping ? <Traveller path={scrapePath} colour={RUST} /> : null}
        {!reduced && scraping ? <Traveller path={scrapePath} reverse colour={GREEN} /> : null}
        {!reduced && alert.state === "firing" ? <Traveller path={alertPath} colour={RUST} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={midScrape} y={a1[1] - 24} en={stopped ? "scrape fails" : `every ${INTERVAL_S} s`} bn={stopped ? "স্ক্রেপ ব্যর্থ" : `প্রতি ${INTERVAL_S} s`} tone={stopped ? "paper" : "green"} /> : null}
        {alertPill ? <Pill className="dts-hop" x={midAlert} y={a2[1] - 24} en={alertPill.en} bn={alertPill.bn} tone={alert.state === "inactive" ? "green" : "paper"} /> : null}

        <IsoCube x={APP.x} y={APP.y} w={APP.w} tone="violet" icon="server" active={step === 0} dim={stopped} lines={[<SvgT key="a" en="App" bn="অ্যাপ" />, <SvgT key="b" en={stopped ? "stopped" : "running"} bn={stopped ? "বন্ধ" : "চলছে"} />]} />
        <Pill className="dts-hop" x={APP.x} y={r2(APP.y - appH - 18)} en={step === 0 ? "/metrics" : `counter · ${total}`} bn={step === 0 ? "/metrics পাতা" : `কাউন্টার · ${total}`} />
        {stopped ? <Pill className="dts-hop" x={APP.x} y={r2(APP.y + appH + 22)} en="no answer" bn="উত্তর নেই" /> : null}

        <IsoCube x={PROM.x} y={PROM.y} w={PROM.w} tone="yellow" icon="db" active={scraping} lines={[<SvgT key="a" en="Prometheus" bn="প্রমিথিউস" />, <SvgT key="b" en="stores" bn="জমা রাখে" />]} />
        {up !== null ? <Pill className="dts-hop" x={PROM.x} y={r2(PROM.y - promH - 18)} en={`up = ${up}`} bn={`up = ${up}`} tone={up === 1 ? "green" : "paper"} /> : null}
        {promNote ? <Pill className="dts-hop" x={PROM.x} y={r2(PROM.y + promH + 22)} en={promNote.en} bn={promNote.bn} tone={panel === "ratio" && above ? "paper" : "green"} /> : null}

        <IsoCube x={AM.x} y={AM.y} w={AM.w} tone={ALERT_TONE[alert.state]} icon="user" active={alert.state === "firing"} dim={alert.name === null} lines={[<SvgT key="a" en="Alert" bn="অ্যালার্ট" />, <SvgT key="b" en="manager" bn="ম্যানেজার" />]} />
        {alert.name !== null ? <Pill className="dts-hop" x={AM.x} y={r2(AM.y - amH - 18)} en={alert.name} bn={alert.name} /> : null}
        {alert.name !== null ? <Pill className="dts-hop" x={AM.x} y={r2(AM.y + amH + 22)} en={stateWord.en} bn={stateWord.bn} tone={alert.state === "inactive" ? "green" : "paper"} /> : null}

        {/* Panel A: the counter. It never goes down. */}
        <Frame x={PANEL_A_X} />
        <PanelTitle x={PANEL_A_X} en="counter · app_requests_total" bn="কাউন্টার · app_requests_total" />
        <line x1={PANEL_A_X + 10} y1={BASE} x2={PANEL_A_X + FRAME_W - 10} y2={BASE} stroke={EDGE} strokeWidth={1.5} />
        {Array.from({ length: SLOTS }, (_, i) => {
          const cx = slotCx(PANEL_A_X, i);
          const shown = i < answered;
          return (
            <g key={i}>
              {shown ? <Bar cx={cx} h={r2((MAX_H * counterAt(i + 1)) / counterAt(SLOTS))} fill={BLUE} label={`${counterAt(i + 1)}`} reduced={!!reduced} /> : <Stub cx={cx} />}
              <Axis cx={cx} text={`${INTERVAL_S * (i + 1)} s`} />
            </g>
          );
        })}

        {/* Panel B: the rate, the histogram, the error ratio, then up. */}
        <Frame x={PANEL_B_X} dashed={panel === "none"} />
        {panel === "rate" ? <PanelTitle x={PANEL_B_X} en="rate · req/s" bn="রেট · req/s" /> : null}
        {panel === "histogram" ? <PanelTitle x={PANEL_B_X} en="histogram · buckets le (s)" bn="হিস্টোগ্রাম · বাকেট le (s)" /> : null}
        {panel === "ratio" ? <PanelTitle x={PANEL_B_X} en="error ratio · %" bn="এরর অনুপাত · %" /> : null}
        {panel === "up" ? <PanelTitle x={PANEL_B_X} en="up · 1 or 0" bn="up · 1 বা 0" /> : null}
        {panel !== "none" ? <line x1={PANEL_B_X + 10} y1={BASE} x2={PANEL_B_X + FRAME_W - 10} y2={BASE} stroke={EDGE} strokeWidth={1.5} /> : null}

        {panel === "rate" || panel === "ratio" || panel === "up"
          ? Array.from({ length: SLOTS }, (_, i) => {
              const cx = slotCx(PANEL_B_X, i);
              const needsTwo = panel !== "up" && i === 0;
              let bar = <Stub cx={cx} />;
              if (panel === "rate" && !needsTwo) bar = <Bar cx={cx} h={r2((MAX_H * rateAt(i + 1)) / (TRAFFIC_RPS + 1))} fill={BLUE} label={`${rateAt(i + 1)}`} reduced={!!reduced} />;
              if (panel === "ratio" && !needsTwo) bar = <Bar cx={cx} h={r2(MAX_H * ratio)} fill={above ? RUST : GREEN} label={`${pct} %`} reduced={!!reduced} />;
              if (panel === "up") bar = ups[i] === 1 ? <Bar cx={cx} h={r2(MAX_H * 0.6)} fill={GREEN} label="1" reduced={!!reduced} /> : <Bar cx={cx} h={0} fill={RUST} label="0" reduced={!!reduced} />;
              return (
                <g key={i}>
                  {bar}
                  <Axis cx={cx} text={`${INTERVAL_S * (i + 1)} s`} />
                </g>
              );
            })
          : null}

        {panel === "histogram"
          ? BUCKETS.map((b, i) => {
              const cx = slotCx(PANEL_B_X, i);
              return (
                <g key={b.le}>
                  <Bar cx={cx} h={r2((MAX_H * b.count) / HIST_TOTAL)} fill={i === P90_BUCKET ? RUST : BLUE} label={`${b.count}`} reduced={!!reduced} />
                  <Axis cx={cx} text={b.le} />
                </g>
              );
            })
          : null}

        {panel === "ratio" ? (
          <g style={transition}>
            <line x1={PANEL_B_X + 10} y1={thresholdY} x2={PANEL_B_X + FRAME_W - 10} y2={thresholdY} stroke={RUST} strokeWidth={2} strokeDasharray="6 5" />
            <text x={PANEL_B_X + 14} y={FRAME_Y + 40} fontSize="11" fontWeight="800" fill={RUST}>
              <SvgT en={`dashed line: alert above ${THRESHOLD_PCT} %`} bn={`ড্যাশ রেখা: অ্যালার্ট ${THRESHOLD_PCT} %-এর ওপরে`} />
            </text>
          </g>
        ) : null}
        {panel === "none" && samples > 0 ? (
          <text x={PANEL_B_X + FRAME_W / 2} y={r2(FRAME_Y + FRAME_H / 2)} textAnchor="middle" fontSize="12" fill="#34302b">
            <SvgT en="next: the rate" bn="পরে: রেট" />
          </text>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span>
            <T en="Failing among each 3 requests" bn="প্রতি 3টি অনুরোধে ব্যর্থ" />
          </span>
          <input
            type="range"
            min={0}
            max={TRAFFIC_RPS}
            step={1}
            value={failing}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampFailing(Number(e.target.value));
              setFailing(v);
              onLive(v);
            }}
          />
          <strong>{`${failing} / ${TRAFFIC_RPS}`}</strong>
        </label>
      </div>
    </div>
  );
}
