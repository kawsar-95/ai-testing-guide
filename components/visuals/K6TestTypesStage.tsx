"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BREAKPOINT_TARGET,
  TEST_TYPES,
  axisFraction,
  capacity,
  durationSeconds,
  formatDuration,
  formatDurationBn,
  isRate,
  optionsText,
  peak,
  percentOfCapacity,
  points,
  segments,
  serverState,
  typeAtStep,
  type ServerState,
  type TestType,
} from "@/lib/visuals/k6-test-types";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Words = { en: string; bn: string };

const FULL_NAME: Record<TestType, Words> = {
  smoke: { en: "Smoke test", bn: "স্মোক টেস্ট" },
  load: { en: "Load test", bn: "লোড টেস্ট" },
  stress: { en: "Stress test", bn: "স্ট্রেস টেস্ট" },
  spike: { en: "Spike test", bn: "স্পাইক টেস্ট" },
  soak: { en: "Soak test", bn: "সোক টেস্ট" },
  breakpoint: { en: "Breakpoint test", bn: "ব্রেকপয়েন্ট টেস্ট" },
};
const SHORT_NAME: Record<TestType, Words> = {
  smoke: { en: "Smoke", bn: "স্মোক" },
  load: { en: "Load", bn: "লোড" },
  stress: { en: "Stress", bn: "স্ট্রেস" },
  spike: { en: "Spike", bn: "স্পাইক" },
  soak: { en: "Soak", bn: "সোক" },
  breakpoint: { en: "Breakpoint", bn: "ব্রেকপয়েন্ট" },
};
/** The goal of each type, as a short note under the server. */
const GOAL: Record<TestType, Words> = {
  smoke: { en: "baseline", bn: "বেসলাইন" },
  load: { en: "typical day", bn: "সাধারণ দিন" },
  stress: { en: "heavier load", bn: "ভারী লোড" },
  spike: { en: "sudden rush", bn: "হঠাৎ চাপ" },
  soak: { en: "slow decay", bn: "ধীর অবনতি" },
  breakpoint: { en: "limit found", bn: "সীমা পাওয়া গেছে" },
};
const STATE_WORD: Record<ServerState, Words> = {
  fine: { en: "fine", bn: "ঠিক আছে" },
  strained: { en: "slow", bn: "ধীর" },
  failing: { en: "failing", bn: "ব্যর্থ" },
};
const STATE_TONE: Record<ServerState, string> = { fine: "green", strained: "yellow", failing: "red" };
const STATE_DOT: Record<ServerState, string> = { fine: "#4f9a58", strained: "#e0b040", failing: "#d0683a" };

// The chart panel, the laptop and the server.
const PANEL = { x: 200, y: 92, w: 340, h: 246 };
const PX0 = 220;
const PX1 = 530;
const BASE = 312;
const TOP = 130;
const LAPTOP = { x: 80, y: 250 };
const SERVER = { x: 690, y: 215, w: 54 };

const r2 = (n: number) => Math.round(n * 100) / 100;

function xOf(type: TestType, t: number): number {
  return r2(PX0 + (t / durationSeconds(type)) * (PX1 - PX0));
}
function yOf(type: TestType, v: number): number {
  return r2(BASE - axisFraction(type, v) * (BASE - TOP));
}
function curve(type: TestType): string {
  return points(type)
    .map((p) => `${xOf(type, p.t)},${yOf(type, p.v)}`)
    .join(" ");
}

/** The load curve of one test type against a system with a capacity, and the same script under it. */
export function K6TestTypesStage({ step, reduced, onLive }: StageProps) {
  const [picked, setPicked] = useState<TestType | null>(null);
  const type: TestType = picked ?? typeAtStep(step);
  const showAll = step >= 6;
  const state = serverState(type);
  const pct = percentOfCapacity(type);
  const top = peak(type);
  const rate = isRate(type);
  const unit = rate ? "/s" : " VUs";

  const label = useBn(
    `Load curve of a ${FULL_NAME[type].en}: peak ${top}${unit}, ${formatDuration(durationSeconds(type))}, server ${STATE_WORD[state].en}`,
    `${FULL_NAME[type].bn} এর লোড কার্ভ: সর্বোচ্চ ${top}${unit}, ${formatDurationBn(durationSeconds(type))}, সার্ভার ${STATE_WORD[state].bn}`,
  );
  const group = useBn("Test type", "টেস্ট টাইপ");

  const pts = points(type);
  const poly = curve(type);
  const first = pts[0];
  const last = pts[pts.length - 1];
  const area = first && last ? `${xOf(type, first.t)},${BASE} ${poly} ${xOf(type, last.t)},${BASE}` : "";
  const capY = yOf(type, capacity(type));
  const peakTimes = pts.filter((p) => p.v === top).map((p) => p.t);
  const peakT = peakTimes.length > 0 ? (Math.min(...peakTimes) + Math.max(...peakTimes)) / 2 : 0;
  const peakX = xOf(type, peakT);
  const peakY = yOf(type, top);
  const segs = segments(type).filter((s) => ((s.to - s.from) / durationSeconds(type)) * (PX1 - PX0) >= 30);
  const bounds = segments(type).map((s) => xOf(type, s.to));

  const a1 = [160, 246] as const;
  const b1 = [196, 246] as const;
  const a2 = [544, SERVER.y] as const;
  const b2 = [SERVER.x - SERVER.w - 10, SERVER.y] as const;
  const path2 = linkPath(a2, b2, 0);
  const dot = STATE_DOT[state];
  const options = optionsText(type);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <defs>
          <linearGradient id="dts-red" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbd9cc" />
            <stop offset="1" stopColor="#e07a58" />
          </linearGradient>
        </defs>
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={80} active />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={state === "fine"} />

        {/* The chart panel. */}
        <rect x={PANEL.x + 3} y={PANEL.y + 4} width={PANEL.w} height={PANEL.h} rx="12" fill="#1d1b18" opacity="0.18" />
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx="12" fill="#fffaf2" stroke="#46413b" strokeWidth="2.2" />
        <path d={`M${PX0} ${TOP - 8}V${BASE}H${PX1 + 4}`} fill="none" stroke="#46413b" strokeWidth="1.6" strokeLinecap="round" />
        <text x={PX0 - 8} y={PANEL.y + 22} fontSize="11" fontWeight="700" fill="#34302b">
          {rate ? <SvgT en={`iterations/s · target ${BREAKPOINT_TARGET}`} bn={`iterations/s · লক্ষ্য ${BREAKPOINT_TARGET}`} /> : <SvgT en="VUs · square-root scale" bn="VU · বর্গমূল স্কেল" />}
        </text>

        {showAll
          ? TEST_TYPES.filter((t) => t !== type).map((t) => <polyline key={t} points={curve(t)} fill="none" stroke="#c6bbac" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />)
          : null}
        <line x1={PX0} y1={capY} x2={PX1} y2={capY} stroke="#d0683a" strokeWidth="1.6" strokeDasharray="6 5" />
        {area ? <polygon points={area} fill="#d0683a" opacity="0.16" /> : null}
        <polyline points={poly} fill="none" stroke="#d0683a" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={peakX} cy={peakY} r="4.5" fill="#fffaf2" stroke="#d0683a" strokeWidth="2.5" />
        <text x={peakX} y={peakY - 10} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
          <SvgT en={`${top}${unit}`} bn={`${top}${unit}`} />
        </text>
        {rate && last ? (
          <g>
            <circle cx={xOf(type, last.t)} cy={yOf(type, last.v)} r="9" fill="#d0683a" stroke="#1d1b18" strokeWidth="2" />
            <path d={`M${xOf(type, last.t) - 3.5} ${yOf(type, last.v) - 3.5}l7 7M${xOf(type, last.t) + 3.5} ${yOf(type, last.v) - 3.5}l-7 7`} stroke="#fffaf2" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : null}
        {rate && last ? <Pill className="dts-hop" x={xOf(type, last.t) - 82} y={yOf(type, last.v) - 32} en="threshold aborts" bn="threshold থামায়" /> : null}

        {bounds.map((x, i) => (
          <line key={i} x1={x} y1={BASE} x2={x} y2={BASE + 5} stroke="#46413b" strokeWidth="1.4" />
        ))}
        {segs.map((s) => (
          <text key={s.from} x={xOf(type, (s.from + s.to) / 2)} y={BASE + 18} textAnchor="middle" fontSize="11" fill="#34302b">
            <SvgT en={formatDuration(s.to - s.from)} bn={formatDurationBn(s.to - s.from)} />
          </text>
        ))}

        <Pill x={PANEL.x + PANEL.w / 2} y={66} en={FULL_NAME[type].en} bn={FULL_NAME[type].bn} tone="green" />
        <line x1={PX0} y1={358} x2={PX0 + 24} y2={358} stroke="#d0683a" strokeWidth="1.6" strokeDasharray="6 5" />
        <text x={PX0 + 32} y={362} fontSize="11" fill="#34302b">
          <SvgT en={`capacity ${capacity(type)}${rate ? "/s" : ""} (example)`} bn={`ক্ষমতা ${capacity(type)}${rate ? "/s" : ""} (উদাহরণ)`} />
        </text>
        <text x={PX1} y={362} textAnchor="end" fontSize="11" fill="#34302b">
          <SvgT en="time →" bn="সময় →" />
        </text>

        {/* The laptop that runs the script, and the link to the server. */}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 82} en="k6 script" bn="k6 স্ক্রিপ্ট" tone="green" />
        {showAll ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 92} en="same code" bn="একই কোড" /> : null}
        <Link id="k6tt-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="k6tt-link-out" from={a2} to={b2} state={state === "failing" ? "request" : "response"} bend={0} />
        {!reduced ? <Traveller path={path2} colour={dot} /> : null}
        <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en={`${top}${unit}`} bn={`${top}${unit}`} />

        {/* The server turns green, amber or red. */}
        <IsoCube
          x={SERVER.x}
          y={SERVER.y}
          w={SERVER.w}
          tone={STATE_TONE[state] as unknown as Tone}
          icon="server"
          active
          lines={[<SvgT key="a" en="System" bn="সিস্টেম" />, <SvgT key="b" en={STATE_WORD[state].en} bn={STATE_WORD[state].bn} />]}
        />
        <Pill className="dts-hop" x={SERVER.x} y={SERVER.y - SERVER.w * 1.155 - 18} en={`${pct} % of capacity`} bn={`${pct} % ক্ষমতার`} tone={state === "fine" ? "green" : "paper"} />
        <Pill className="dts-hop" x={SERVER.x} y={SERVER.y + SERVER.w * 1.155 + 24} en={GOAL[type].en} bn={GOAL[type].bn} />

        {/* The script: the code is the same, only the options change. */}
        <rect x={60} y={382} width={680} height={88} rx="10" fill="#fffaf2" stroke="#46413b" strokeWidth="2" />
        <rect x={68} y={390} width={664} height={32} rx="6" fill="#dfeccb" />
        <rect x={68} y={430} width={664} height={32} rx="6" fill="#f6dccb" />
        <text x={80} y={411} fontSize="12" fontWeight="700" fill="#1d1b18">
          <SvgT en="same every time" bn="প্রতিবার একই" />
        </text>
        <text x={250} y={411} fontSize="12" fontFamily="ui-monospace, monospace" fill="#1d1b18">
          <SvgT en="http.get(url); check(res, status 200)" bn="http.get(url); check(res, status 200)" />
        </text>
        <text x={80} y={451} fontSize="12" fontWeight="700" fill="#1d1b18">
          <SvgT en="only this changes" bn="শুধু এটা বদলায়" />
        </text>
        <text x={250} y={451} fontSize="12" fontFamily="ui-monospace, monospace" fontWeight="700" fill="#1d1b18">
          <SvgT en={`options: ${options}`} bn={`options: ${options}`} />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {TEST_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            className="btn btn-outline"
            aria-pressed={type === t}
            onClick={() => {
              setPicked(t);
              onLive(t);
            }}
          >
            <T en={SHORT_NAME[t].en} bn={SHORT_NAME[t].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
