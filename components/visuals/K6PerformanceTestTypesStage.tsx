"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CAPACITY_VUS,
  DEFAULT_DURATION_INDEX,
  DURATIONS_MIN,
  MEM_FULL,
  NORMAL_VUS,
  SLIDER_MAX_MIN,
  SPIKE_VUS,
  STRESS_VUS,
  VOLUME_GB,
  VOLUME_VUS,
  clampIndex,
  durationLabel,
  durationMinutes,
  durationText,
  memLevel,
  memoryCurve,
  memoryPct,
  nameFor,
  peakVus,
  shapeFor,
  shapeLabel,
  verdictFor,
  type Point,
  type Verdict,
} from "@/lib/visuals/k6-performance-test-types";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const INK = "#1d1b18";
const EDGE = "#46413b";
const RUST = "#d0683a";
const GREEN = "#4f9a58";

const LAPTOP = { x: 105, y: 150 };
const SERVER = { x: 610, y: 150, w: 52 };
const PANEL = { x: 50, y: 276, w: 700, h: 200 };
const PLOT = { x0: 100, width: 620, base: 450 };
const GAUGE = { x: 724, y: 96, w: 22, h: 134 };

const px = (t: number) => Math.round((PLOT.x0 + t * PLOT.width) * 100) / 100;
const pyVus = (v: number) => Math.round((PLOT.base - v * 0.28) * 100) / 100;
const pyPct = (p: number) => Math.round((PLOT.base - p * 1.4) * 100) / 100;

const VERDICT_TEXT: Record<Verdict, { en: string; bn: string }> = {
  ok: { en: "healthy", bn: "ঠিক আছে" },
  limit: { en: "limit reached", bn: "সীমায় পৌঁছেছে" },
  overload: { en: "errors begin", bn: "এরর শুরু" },
  memory: { en: "out of memory", bn: "মেমরি শেষ" },
};

function pointsOf(shape: readonly Point[], y: (v: number) => number): string {
  return shape.map((p) => `${px(p.t)},${y(p.v)}`).join(" ");
}

/** One system, hit with a different load shape at each step. */
export function K6PerformanceTestTypesStage({ step, reduced, onLive }: StageProps) {
  const [index, setIndex] = useState(DEFAULT_DURATION_INDEX);
  const i = clampIndex(index);
  const minutes = durationMinutes(i);
  const mem = memoryPct(minutes);
  const verdict = verdictFor(step, i);
  const failing = verdict === "overload" || verdict === "memory";
  const vus = peakVus(step);
  const shape = shapeFor(step);
  const name = nameFor(step);
  const loadLabel = shapeLabel(step);
  const time = durationText(step);
  const isVolume = step === 6;
  const isMemory = step === 5;
  const showGauge = step === 4 || isMemory;
  const capY = pyVus(CAPACITY_VUS);

  const label = useBn(`${name.en}: one system under a different load shape`, `${name.bn}: আলাদা load shape-এ একটা সিস্টেম`);
  const group = useBn("Run length", "চলার সময়");
  const sliderLabel = useBn("Run length of the soak test", "সোক টেস্ট চলার সময়");

  const a = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b = [SERVER.x - SERVER.w - 10, SERVER.y] as const;
  const path = linkPath(a, b, 0);
  const linkState = failing || verdict === "limit" ? "request" : "response";

  const curve = memoryCurve();
  const markX = px(minutes / SLIDER_MAX_MIN);
  const markY = pyPct(mem);
  const markPillY = markY < 340 ? markY + 26 : markY - 24;
  const gaugeFill = Math.round((mem / MEM_FULL) * GAUGE.h * 100) / 100;
  const level = memLevel(mem);
  const gaugeColour = level === "full" ? RUST : level === "high" ? "#e0b040" : GREEN;
  const overHeight = Math.max(0, capY - PANEL.y);
  const volumeDataW = 500;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <defs>
          <clipPath id="ptt-over">
            <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={overHeight} />
          </clipPath>
        </defs>
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={!failing} />

        <Link id="ptt-link" from={a} to={b} state={linkState} bend={0} />
        {!reduced ? <Traveller path={path} colour={failing || verdict === "limit" ? RUST : GREEN} /> : null}
        <Pill className="dts-hop" x={(a[0] + b[0]) / 2} y={a[1] - 26} en={loadLabel.en} bn={loadLabel.bn} />

        <Pill x={400} y={34} en={name.en} bn={name.bn} tone="green" />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill className="dts-hop" x={LAPTOP.x} y={50} en={`VUs · ${vus}`} bn={`ইউজার · ${vus}`} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="users (VUs)" bn="ইউজার (VU)" tone="green" />

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone={verdict === "ok" ? "green" : "yellow"} icon={isVolume ? "db" : "server"} active lines={[<SvgT key="a" en="System" bn="সিস্টেম" />]} />
        <Pill className="dts-hop" x={SERVER.x} y={SERVER.y + 100} en={isVolume ? `${VOLUME_GB} GB data` : VERDICT_TEXT[verdict].en} bn={isVolume ? `${VOLUME_GB} GB ডেটা` : VERDICT_TEXT[verdict].bn} tone={verdict === "ok" ? "green" : "paper"} />

        {showGauge ? (
          <g>
            <Pill x={GAUGE.x + GAUGE.w / 2} y={GAUGE.y - 24} en="memory" bn="মেমরি" />
            <rect x={GAUGE.x + 2.5} y={GAUGE.y + 4} width={GAUGE.w} height={GAUGE.h} rx={5} fill={INK} opacity={0.18} />
            <rect x={GAUGE.x} y={GAUGE.y} width={GAUGE.w} height={GAUGE.h} rx={5} fill="#f4ece0" stroke={EDGE} strokeWidth={2.2} />
            <rect x={GAUGE.x + 2} y={GAUGE.y + GAUGE.h - gaugeFill} width={GAUGE.w - 4} height={Math.max(0, gaugeFill - 2)} rx={3} fill={gaugeColour} opacity={0.9} />
            <rect x={GAUGE.x} y={GAUGE.y} width={GAUGE.w} height={GAUGE.h} rx={5} fill="none" stroke={EDGE} strokeWidth={2.2} />
            <Pill className="dts-hop" x={GAUGE.x + GAUGE.w / 2} y={GAUGE.y + GAUGE.h + 24} en={`${mem} %`} bn={`${mem} %`} tone={level === "full" ? "paper" : "green"} />
          </g>
        ) : null}

        {/* The chart: the load shape of the step, or memory over time at step 5. */}
        <rect x={PANEL.x + 2.5} y={PANEL.y + 4} width={PANEL.w} height={PANEL.h} rx={14} fill={INK} opacity={0.14} />
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={14} fill="#fffaf2" stroke={EDGE} strokeWidth={2} />
        <path d={`M${PLOT.x0} ${PLOT.base}H${PLOT.x0 + PLOT.width}M${PLOT.x0} ${PLOT.base}V${PANEL.y + 24}`} fill="none" stroke={EDGE} strokeWidth={1.6} strokeLinecap="round" />
        <text x={PLOT.x0 + 6} y={PANEL.y + 22} fontSize="12" fontWeight="700" fill="#34302b">
          {isMemory ? <SvgT en="memory used" bn="ব্যবহৃত মেমরি" /> : isVolume ? <SvgT en="what grows" bn="কী বাড়ে" /> : <SvgT en="VUs over time" bn="সময়ের সাথে VU" />}
        </text>
        <text x={PLOT.x0 + PLOT.width} y={PANEL.y + PANEL.h + 16} textAnchor="end" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en={`time → ${time.en}`} bn={`সময় → ${time.bn}`} />
        </text>

        {!isMemory && !isVolume ? (
          <g>
            <line x1={PLOT.x0} y1={capY} x2={PLOT.x0 + PLOT.width} y2={capY} stroke={RUST} strokeWidth={2} strokeDasharray="6 5" />
            <text x={PLOT.x0 + PLOT.width} y={capY - 6} textAnchor="end" fontSize="12" fontWeight="700" fill={RUST}>
              <SvgT en={`limit ${CAPACITY_VUS}`} bn={`সীমা ${CAPACITY_VUS}`} />
            </text>
            <polygon points={`${pointsOf(shape, pyVus)} ${px(shape[shape.length - 1]?.t ?? 1)},${PLOT.base} ${px(shape[0]?.t ?? 0)},${PLOT.base}`} fill={GREEN} opacity={0.16} />
            <polyline points={pointsOf(shape, pyVus)} fill="none" stroke={GREEN} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
            <polyline points={pointsOf(shape, pyVus)} fill="none" stroke={RUST} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" clipPath="url(#ptt-over)" />
            {step === 1 ? (
              <g>
                <circle cx={px(0.8)} cy={capY} r={9} fill="#fffaf2" stroke={RUST} strokeWidth={3} />
                <Pill className="dts-hop" x={px(0.8) - 110} y={capY - 40} en="the system fails here" bn="সিস্টেম এখানে ফেইল" />
              </g>
            ) : null}
            {step === 2 ? <Pill className="dts-hop" x={px(0.5)} y={pyVus(STRESS_VUS) + 52} en="above the limit" bn="সীমার উপরে" /> : null}
            {step === 3 ? <Pill className="dts-hop" x={px(0.38) + 110} y={pyVus(SPIKE_VUS) + 12} en={`${SPIKE_VUS} VUs at once`} bn={`একসাথে ${SPIKE_VUS} VU`} /> : null}
            {step === 0 ? <Pill className="dts-hop" x={px(0.5)} y={pyVus(NORMAL_VUS) + 34} en="under the limit" bn="সীমার নিচে" tone="green" /> : null}
            {step === 4 ? <Pill className="dts-hop" x={px(0.5)} y={pyVus(NORMAL_VUS) + 34} en={`normal load · ${durationLabel(minutes)} run`} bn={`স্বাভাবিক load · ${durationLabel(minutes)}`} tone="green" /> : null}
          </g>
        ) : null}

        {isMemory ? (
          <g>
            <line x1={PLOT.x0} y1={pyPct(MEM_FULL)} x2={PLOT.x0 + PLOT.width} y2={pyPct(MEM_FULL)} stroke={RUST} strokeWidth={2} strokeDasharray="6 5" />
            <text x={PLOT.x0 + 8} y={pyPct(MEM_FULL) - 6} fontSize="12" fontWeight="700" fill={RUST}>
              <SvgT en="memory full" bn="মেমরি পূর্ণ" />
            </text>
            <polyline points={pointsOf(curve, pyPct)} fill="none" stroke={RUST} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={markX} cy={markY} r={9} fill="#fffaf2" stroke={level === "full" ? RUST : GREEN} strokeWidth={3} />
            <Pill className="dts-hop" x={Math.max(150, Math.min(690, markX))} y={markPillY} en={`${durationLabel(minutes)} · ${mem} %`} bn={`${durationLabel(minutes)} · ${mem} %`} tone={level === "full" ? "paper" : "green"} />
          </g>
        ) : null}

        {isVolume ? (
          <g>
            <rect x={PLOT.x0} y={314} width={8} height={30} rx={6} fill={GREEN} stroke={EDGE} strokeWidth={2} />
            <Pill className="dts-hop" x={PLOT.x0 + 90} y={329} en={`${VOLUME_VUS} users`} bn={`${VOLUME_VUS} ইউজার`} />
            <rect x={PLOT.x0} y={376} width={volumeDataW} height={44} rx={6} fill={RUST} stroke={EDGE} strokeWidth={2} />
            <Pill x={PLOT.x0 + volumeDataW / 2} y={398} en={`${VOLUME_GB} GB of data`} bn={`${VOLUME_GB} GB ডেটা`} tone="green" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label htmlFor="ptt-duration" className="shrink-0">
          <T en="Run length" bn="চলার সময়" />
        </label>
        <input
          id="ptt-duration"
          type="range"
          aria-label={sliderLabel}
          min={0}
          max={DURATIONS_MIN.length - 1}
          step={1}
          value={i}
          onChange={(e) => {
            const next = clampIndex(Number(e.target.value));
            setIndex(next);
            onLive(next);
          }}
          className="min-w-0 flex-1"
        />
        <span className="w-14 shrink-0 text-right tabular-nums">{durationLabel(minutes)}</span>
      </div>
    </div>
  );
}
