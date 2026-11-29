"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BODY_BYTES,
  INTRO_STEP,
  MAX_FAILED,
  METRIC_IDS,
  THRESHOLD_STEP,
  THRESHOLD_TEXT,
  TOTAL,
  VERDICT_STEP,
  clampFailed,
  counterCount,
  failedIndices,
  introduced,
  rateText,
  testPasses,
  thresholdPass,
  trendP95,
  type MetricId,
} from "@/lib/visuals/k6-custom-metrics";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; tone: Tone; icon: IconName; name: string; sub: { en: string; bn: string }; add: string };

const CUBE_Y = 230;
const CUBE_W = 60;
const POS: Record<MetricId, Place> = {
  counter: { x: 105, tone: "yellow", icon: "plus", name: "Counter", sub: { en: "adds up", bn: "যোগফল" }, add: "add(1)" },
  gauge: { x: 295, tone: "blue", icon: "level", name: "Gauge", sub: { en: "latest", bn: "সবশেষ" }, add: "add(bytes)" },
  rate: { x: 485, tone: "violet", icon: "change", name: "Rate", sub: { en: "share", bn: "অনুপাত" }, add: "add(failed)" },
  trend: { x: 675, tone: "green", icon: "clock", name: "Trend", sub: { en: "percentiles", bn: "পারসেন্টাইল" }, add: "add(ms)" },
};

const CELL_W = 12;
const CELL_GAP = 2;
const PER_ROW = 50;
const X0 = (800 - (PER_ROW * CELL_W + (PER_ROW - 1) * CELL_GAP)) / 2;

function readout(id: MetricId, failed: number): { en: string; bn: string } {
  if (id === "counter") return { en: `count ${counterCount(failed)}`, bn: `গণনা ${counterCount(failed)}` };
  if (id === "gauge") return { en: `value ${BODY_BYTES}`, bn: `মান ${BODY_BYTES}` };
  if (id === "rate") return { en: `rate ${rateText(failed)}`, bn: `রেট ${rateText(failed)}` };
  return { en: `p(95) ${trendP95()} ms`, bn: `p(95) ${trendP95()} ms` };
}

/** One stream of requests going into four metric cubes, with a slider for the failed share. */
export function K6CustomMetricsStage({ step, reduced, onLive }: StageProps) {
  const [failed, setFailed] = useState(0);
  const pass = thresholdPass(failed);
  const ok = testPasses(failed);
  const failedSet = new Set(failedIndices(failed));
  const showThresholds = step >= THRESHOLD_STEP;
  const showVerdict = step >= VERDICT_STEP;
  const streaming = step >= 1;

  const label = useBn(
    `Four custom metrics fed by 100 requests, ${failed} failed`,
    `100টা অনুরোধ থেকে চারটা custom metric, ${failed}টা ব্যর্থ`,
  );
  const group = useBn("Failed requests", "ব্যর্থ অনুরোধ");
  const sliderLabel = useBn("Failed requests, out of 100", "100টার মধ্যে ব্যর্থ অনুরোধ");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* The stream: one small cell for each request. */}
        <text x={X0} y={14} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="100 requests →" bn="100টা অনুরোধ →" />
        </text>
        <text x={800 - X0} y={14} fontSize="12" textAnchor="end" fill="#34302b">
          <SvgT en="orange = failed (status ≥ 400)" bn="কমলা = ব্যর্থ (status ≥ 400)" />
        </text>
        {Array.from({ length: TOTAL }, (_, i) => {
          const col = i % PER_ROW;
          const row = Math.floor(i / PER_ROW);
          const bad = streaming && failedSet.has(i);
          return (
            <rect
              key={i}
              x={X0 + col * (CELL_W + CELL_GAP)}
              y={24 + row * 16}
              width={CELL_W}
              height={12}
              rx={3}
              fill={!streaming ? "none" : bad ? "#d0683a" : "#cfe3b2"}
              stroke={!streaming ? "#c6bbac" : bad ? "#a8503a" : "#7fc278"}
              strokeWidth={1.2}
              strokeDasharray={!streaming ? "3 3" : undefined}
            />
          );
        })}

        {METRIC_IDS.map((id) => {
          const p = POS[id];
          const on = introduced(step, id);
          const live = step === 1 || on;
          const a: readonly [number, number] = [p.x, 66];
          const b: readonly [number, number] = [p.x, CUBE_Y - CUBE_W * 1.155 - 10];
          const path = linkPath(a, b, 0);
          return (
            <g key={id}>
              <Tile x={p.x} y={CUBE_Y + CUBE_W * 0.75} w={CUBE_W * 1.55} active={step === INTRO_STEP[id] || step >= VERDICT_STEP} />
              <Link id={`k6cm-link-${id}`} from={a} to={b} state={live && streaming ? "request" : "idle"} bend={0} />
              {!reduced && live && streaming ? <Traveller path={path} colour="#d0683a" /> : null}
              {streaming ? <Pill className="dts-hop" x={p.x} y={112} en={p.add} bn={p.add} /> : null}
            </g>
          );
        })}

        {METRIC_IDS.map((id) => {
          const p = POS[id];
          const on = introduced(step, id);
          const dim = step === 0 || (step >= 2 && !on);
          const text = readout(id, failed);
          const lamp = pass[id] ? "#4f9a58" : "#d0683a";
          return (
            <g key={id}>
              <IsoCube
                x={p.x}
                y={CUBE_Y}
                w={CUBE_W}
                tone={p.tone}
                icon={p.icon}
                active={step === INTRO_STEP[id] || step >= VERDICT_STEP}
                dim={dim}
                lines={[<SvgT key="a" en={p.name} bn={p.name} />, <SvgT key="b" en={p.sub.en} bn={p.sub.bn} />]}
              />
              {on ? <Pill className="dts-hop" x={p.x} y={338} en={text.en} bn={text.bn} /> : null}
              {showThresholds && on ? (
                <g className="dts-hop">
                  <Pill x={p.x} y={376} en={THRESHOLD_TEXT[id]} bn={THRESHOLD_TEXT[id]} />
                  <circle cx={p.x - 30} cy={414} r={9} fill={lamp} stroke="#1d1b18" strokeWidth={2} />
                  <text x={p.x - 14} y={419} fontSize="13" fontWeight="800" fill="#1d1b18">
                    {pass[id] ? <SvgT en="pass" bn="পাস" /> : <SvgT en="fail" bn="ব্যর্থ" />}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}

        {showVerdict ? (
          <g className="dts-hop">
            <rect x={160} y={440} width={480} height={36} rx={18} fill={ok ? "#cfe3b2" : "#f3d3c4"} stroke={ok ? "#4f9a58" : "#d0683a"} strokeWidth={3} />
            <text x={400} y={463} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d1b18">
              {ok ? <SvgT en="All 4 thresholds pass · exit code 0" bn="৪টা threshold পাস · exit code 0" /> : <SvgT en="A threshold fails · the test fails" bn="একটা threshold ব্যর্থ · টেস্ট ব্যর্থ" />}
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Failed" bn="ব্যর্থ" /> · {failed} / {TOTAL}
          </span>
          <input
            type="range"
            min={0}
            max={MAX_FAILED}
            step={1}
            value={failed}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampFailed(Number(e.target.value));
              setFailed(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
