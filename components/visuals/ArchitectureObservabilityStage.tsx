"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  AXIS_MAX_MS,
  LOG_LINES,
  SMS_MAX_MS,
  SMS_MIN_MS,
  SMS_PAGE_MS,
  SMS_STEP_MS,
  NORMAL_P95_MS,
  SLOW_P95_MS,
  TRACE_ID,
  fmtMs,
  idShared,
  sharePercent,
  slowestId,
  spansFor,
  totalMs,
  viewFor,
  type SpanId,
} from "@/lib/visuals/architecture-observability";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 80, y: 125 };
const METRICS = { x: 270, y: 110, w: 42 };
const LOGS = { x: 500, y: 110, w: 42 };
const TRACE = { x: 720, y: 110, w: 42 };

const PANEL = { x: 40, y: 238, w: 720, h: 244 };
const X0 = 200;
const BAR_W = 530;
const bx = (ms: number) => Math.round((X0 + (ms * BAR_W) / AXIS_MAX_MS) * 100) / 100;
const bw = (ms: number) => Math.round(((ms * BAR_W) / AXIS_MAX_MS) * 100) / 100;

const NAMES: Record<SpanId, { en: string; bn: string }> = {
  gateway: { en: "API gateway", bn: "API গেটওয়ে" },
  backend: { en: "backend", bn: "ব্যাকএন্ড" },
  db: { en: "DB", bn: "ডেটাবেস" },
  sms: { en: "SMS provider", bn: "SMS প্রোভাইডার" },
};
const FILL: Record<SpanId, string> = { gateway: "#9dbde4", backend: "#c7b5e6", db: "#a9d08a", sms: "#f0c460" };

const MSG = {
  login: { en: "login request", bn: "লগইন অনুরোধ" },
  code: { en: "send login code", bn: "লগইন কোড পাঠানো" },
  timeout: { en: "timeout from SMS provider", bn: "SMS provider থেকে টাইমআউট" },
} as const;

const TITLE = {
  metrics: { en: "Metrics · login p95", bn: "মেট্রিক · লগইন p95" },
  logs: { en: "Logs · one line per event", bn: "লগ · প্রতি ঘটনায় এক লাইন" },
  trace: { en: "Trace · one slow login", bn: "ট্রেস · একটা ধীর লগইন" },
} as const;

/** Where the objects meet their links: on the cube edge, with a small gap. */
const L0A = [LAPTOP.x + 84, LAPTOP.y + 4] as const;
const L0B = [METRICS.x - METRICS.w - 10, METRICS.y] as const;
const L1A = [METRICS.x + METRICS.w + 10, METRICS.y] as const;
const L1B = [LOGS.x - LOGS.w - 10, LOGS.y] as const;
const L2A = [LOGS.x + LOGS.w + 10, LOGS.y] as const;
const L2B = [TRACE.x - TRACE.w - 10, TRACE.y] as const;

/** Slow login, from the metric to the logs to one trace, with a slider for the SMS call. */
export function ArchitectureObservabilityStage({ step, reduced, onLive }: StageProps) {
  const [sms, setSms] = useState(SMS_PAGE_MS);
  const view = viewFor(step);
  const shared = idShared(step);
  const total = totalMs(sms);
  const share = sharePercent(sms);
  const spans = spansFor(sms);
  const slow = slowestId(sms);
  const label = useBn(
    `Slow login: ${view} view, SMS call ${fmtMs(sms)}, trace total ${fmtMs(total)}`,
    `ধীর লগইন: ${view} ভিউ, SMS কল ${fmtMs(sms)}, ট্রেস মোট ${fmtMs(total)}`,
  );
  const group = useBn("SMS call time", "SMS কলের সময়");
  const sliderLabel = useBn(`SMS call time, ${fmtMs(sms)}`, `SMS কলের সময়, ${fmtMs(sms)}`);

  const path0 = linkPath(L0A, L0B, 0);
  const path1 = linkPath(L1A, L1B, 0);
  const path2 = linkPath(L2A, L2B, 0);
  const slowName = NAMES[slow];
  const title = TITLE[view];
  const traceNote = step >= 4 ? { en: `SMS ${share}% of trace`, bn: `SMS · ট্রেসের ${share}%` } : step === 3 ? { en: `trace ID ${TRACE_ID}`, bn: `ট্রেস ID ${TRACE_ID}` } : null;

  const metricRows = [
    { en: "normal p95", bn: "স্বাভাবিক p95", ms: NORMAL_P95_MS, fill: "#4f9a58", y: 322, show: true },
    { en: "p95 now", bn: "এখন p95", ms: SLOW_P95_MS, fill: "#d0683a", y: 382, show: step >= 1 },
  ];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={76} active={step === 0} />
        <Tile x={METRICS.x} y={METRICS.y + METRICS.w * 0.75} w={METRICS.w * 1.55} active={step === 1} />
        <Tile x={LOGS.x} y={LOGS.y + LOGS.w * 0.75} w={LOGS.w * 1.55} active={step === 2 || step === 3 || step === 7} />
        <Tile x={TRACE.x} y={TRACE.y + TRACE.w * 0.75} w={TRACE.w * 1.55} active={step >= 4 && step <= 6} />

        <Link id="obs-link-0" from={L0A} to={L0B} state={step >= 1 ? "request" : "idle"} bend={0} />
        <Link id="obs-link-1" from={L1A} to={L1B} state={step >= 2 ? "request" : "idle"} bend={0} />
        <Link id="obs-link-2" from={L2A} to={L2B} state={shared ? "response" : step === 7 ? "skipped" : "idle"} bend={0} />
        {!reduced && step === 1 ? <Traveller path={path0} colour="#d0683a" /> : null}
        {!reduced && step === 2 ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && step === 3 ? <Traveller path={path2} colour="#4f9a58" /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={(L1A[0] + L1B[0]) / 2} y={METRICS.y} en="drill down" bn="গভীরে দেখা" /> : null}
        {shared ? <Pill className="dts-hop" x={(L2A[0] + L2B[0]) / 2} y={LOGS.y} en="trace ID" bn="ট্রেস ID" tone="green" /> : null}
        {step === 7 ? <Pill className="dts-hop" x={(L2A[0] + L2B[0]) / 2} y={LOGS.y} en="no ID" bn="ID নেই" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en="student · login" bn="শিক্ষার্থী · লগইন" tone="green" />

        <IsoCube x={METRICS.x} y={METRICS.y} w={METRICS.w} tone="yellow" icon="level" active={step === 1} dim={step < 1} lines={[<SvgT key="a" en="Metrics" bn="মেট্রিক" />]} />
        <Pill className="dts-hop" x={METRICS.x} y={METRICS.y + 80} en={`p95 ${fmtMs(step >= 1 ? SLOW_P95_MS : NORMAL_P95_MS)}`} bn={`p95 ${fmtMs(step >= 1 ? SLOW_P95_MS : NORMAL_P95_MS)}`} tone={step >= 1 ? "paper" : "green"} />

        <IsoCube x={LOGS.x} y={LOGS.y} w={LOGS.w} tone="blue" icon="steps" active={step === 2 || step === 3 || step === 7} dim={step < 2} lines={[<SvgT key="a" en="Logs" bn="লগ" />]} />
        {step >= 2 ? <Pill className="dts-hop" x={LOGS.x} y={LOGS.y + 80} en={step === 7 ? "can't join lines" : "SMS timeouts"} bn={step === 7 ? "লাইন জোড়া যায় না" : "SMS টাইমআউট"} /> : null}

        <IsoCube x={TRACE.x} y={TRACE.y} w={TRACE.w} tone="violet" icon="hops" active={step >= 4 && step <= 6} dim={step < 3 || step === 7} lines={[<SvgT key="a" en="Trace" bn="ট্রেস" />]} />
        {traceNote && step !== 7 ? <Pill className="dts-hop" x={TRACE.x} y={TRACE.y + 80} en={traceNote.en} bn={traceNote.bn} tone={step >= 5 ? "green" : "paper"} /> : null}

        {/* The big panel: metrics, then logs, then the trace tree. */}
        <rect x={PANEL.x + 3} y={PANEL.y + 4} width={PANEL.w} height={PANEL.h} rx={14} fill="#1d1b18" opacity={0.18} />
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={14} fill="#fffaf2" stroke="#46413b" strokeWidth={2} />
        <text x={62} y={270} fontSize={13} fontWeight={800} fill="#1d1b18">
          <SvgT en={title.en} bn={title.bn} />
        </text>

        {view === "metrics" ? (
          <g>
            {metricRows.map((r) =>
              r.show ? (
                <g key={r.en}>
                  <text x={62} y={r.y + 5} fontSize={12} fontWeight={700} fill="#34302b">
                    <SvgT en={r.en} bn={r.bn} />
                  </text>
                  <rect x={X0} y={r.y - 16} width={bw(r.ms)} height={32} rx={8} fill={r.fill} stroke="#46413b" strokeWidth={2} />
                  {r.ms >= 1000 ? (
                    <text x={X0 + bw(r.ms) - 12} y={r.y + 5} textAnchor="end" fontSize={14} fontWeight={800} fill="#fffaf2">
                      <SvgT en={fmtMs(r.ms)} bn={fmtMs(r.ms)} />
                    </text>
                  ) : (
                    <text x={X0 + bw(r.ms) + 10} y={r.y + 5} fontSize={14} fontWeight={800} fill="#1d1b18">
                      <SvgT en={fmtMs(r.ms)} bn={fmtMs(r.ms)} />
                    </text>
                  )}
                </g>
              ) : null,
            )}
            <text x={400} y={448} textAnchor="middle" fontSize={12} fontWeight={600} fill="#34302b">
              {step === 0 ? <SvgT en="Students say: login is slow" bn="শিক্ষার্থীরা বলছে: লগইন ধীর" /> : <SvgT en="A metric says that something is wrong, not why" bn="মেট্রিক বলে কিছু ভুল আছে, কেন তা নয়" />}
            </text>
          </g>
        ) : null}

        {view === "logs" ? (
          <g>
            {step === 3 ? <Pill className="dts-hop" x={620} y={266} en={`ID ${TRACE_ID} · one request`} bn={`ID ${TRACE_ID} · একটা অনুরোধ`} tone="green" /> : null}
            {step === 7 ? <Pill className="dts-hop" x={620} y={266} en="which line is whose?" bn="কোন লাইন কার?" /> : null}
            {LOG_LINES.map((line, i) => {
              const y = 304 + i * 34;
              const mine = shared && line.id === TRACE_ID;
              const dimmed = shared && line.id !== TRACE_ID;
              const bad = line.msg === "timeout";
              return (
                <g key={i} opacity={dimmed ? 0.45 : 1}>
                  {mine ? <rect x={54} y={y - 15} width={692} height={30} rx={8} fill="#f6dcc8" stroke="#d0683a" strokeWidth={1.5} /> : null}
                  <circle cx={70} cy={y} r={5} fill={bad && step >= 2 ? "#d0683a" : "#4f9a58"} />
                  <text x={86} y={y + 4.5} fontSize={12} fontWeight={800} fill="#1d1b18">
                    <SvgT en={line.svc} bn={line.svc} />
                  </text>
                  <text x={190} y={y + 4.5} fontSize={12} fill="#1d1b18">
                    <SvgT en={MSG[line.msg].en} bn={MSG[line.msg].bn} />
                  </text>
                  {step === 3 || step === 7 ? (
                    <g>
                      <rect x={640} y={y - 11} width={84} height={22} rx={6} fill={step === 7 ? "none" : "#fffaf2"} stroke={step === 7 ? "#c6bbac" : "#46413b"} strokeWidth={1.5} strokeDasharray={step === 7 ? "4 4" : undefined} />
                      <text x={682} y={y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={step === 7 ? "#8a7e70" : "#1d1b18"}>
                        <SvgT en={step === 7 ? "ID ?" : `ID ${line.id}`} bn={step === 7 ? "ID ?" : `ID ${line.id}`} />
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>
        ) : null}

        {view === "trace" ? (
          <g>
            {step === 5 ? <Pill className="dts-hop" x={600} y={266} en={`slowest span: ${slowName.en}`} bn={`সবচেয়ে ধীর: ${slowName.bn}`} /> : null}
            {step === 6 ? <Pill className="dts-hop" x={600} y={266} en={`cause: ${slowName.en}`} bn={`কারণ: ${slowName.bn}`} tone="green" /> : null}
            {[0, 1000, 2000, 3000].map((ms) => (
              <g key={ms}>
                <line x1={bx(ms)} y1={286} x2={bx(ms)} y2={450} stroke="#e3d8c8" strokeWidth={1.5} strokeDasharray="4 5" />
                <text x={bx(ms)} y={469} textAnchor="middle" fontSize={11} fill="#6c6358">
                  <SvgT en={`${ms / 1000} s`} bn={`${ms / 1000} s`} />
                </text>
              </g>
            ))}
            <path d="M66 318V430M66 346H76M66 388H76M66 430H76" fill="none" stroke="#8a7e70" strokeWidth={1.5} strokeLinecap="round" />
            {spans.map((s, i) => {
              const y = 304 + i * 42;
              const hot = step >= 5 && s.id === slow;
              const faded = step >= 5 && !hot && s.id !== "gateway";
              const wide = bw(s.durMs) >= 70;
              return (
                <g key={s.id} opacity={faded ? 0.6 : 1}>
                  {hot ? <rect x={52} y={y - 19} width={696} height={38} rx={8} fill="#f6dcc8" /> : null}
                  <text x={s.id === "gateway" ? 58 : 82} y={y + 4.5} fontSize={12} fontWeight={700} fill="#1d1b18">
                    <SvgT en={NAMES[s.id].en} bn={NAMES[s.id].bn} />
                  </text>
                  <rect x={bx(s.startMs)} y={y - 13} width={bw(s.durMs)} height={26} rx={6} fill={hot ? "#d0683a" : FILL[s.id]} stroke="#1d1b18" strokeWidth={hot ? 3 : 2} />
                  <text
                    x={wide ? bx(s.startMs) + bw(s.durMs) - 10 : bx(s.startMs) + bw(s.durMs) + 8}
                    y={y + 4.5}
                    textAnchor={wide ? "end" : "start"}
                    fontSize={12}
                    fontWeight={800}
                    fill={hot && wide ? "#fffaf2" : "#1d1b18"}
                  >
                    <SvgT en={fmtMs(s.durMs)} bn={fmtMs(s.durMs)} />
                  </text>
                </g>
              );
            })}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex w-full flex-col gap-1 text-sm">
          <span>
            <T en="SMS call time" bn="SMS কলের সময়" />: <strong>{fmtMs(sms)}</strong>
          </span>
          <input
            type="range"
            min={SMS_MIN_MS}
            max={SMS_MAX_MS}
            step={SMS_STEP_MS}
            value={sms}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setSms(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
