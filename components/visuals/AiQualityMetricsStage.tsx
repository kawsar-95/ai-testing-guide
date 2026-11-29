"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { INPUT_TOKENS, MAX_SLOW, MEAN_SCORE, OUTPUT_TOKENS, REQUESTS, average, costUsd, hallucinationRate, isSlow, latencies, p95, secs } from "@/lib/visuals/ai-quality-metrics";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 130 };
const AGG = { x: 400, y: 130, w: 62 };
const DASH = { x: 690, y: 130, w: 52 };
const BASE_Y = 470;
const PER_S = 18;
const BAR_W = 20;
const BAR_GAP = 5;
const BAR_X0 = 150;

/** The path from eval run to dashboard, and 20 latency bars with the average and P95 lines. */
export function AiQualityMetricsStage({ step, reduced, onLive }: StageProps) {
  const [slow, setSlow] = useState(1);
  const bars = latencies(slow);
  const avg = average(slow);
  const pct = p95(slow);
  const showBars = step >= 3;
  const showAvg = step >= 4;
  const showP95 = step >= 5;
  const showCost = step === 6;
  const broken = step >= 7;

  const label = useBn(
    `Eval run to dashboard, ${REQUESTS} requests, average ${secs(avg)}, P95 ${secs(pct)}`,
    `eval run থেকে ড্যাশবোর্ড, ${REQUESTS}টি অনুরোধ, গড় ${secs(avg)}, P95 ${secs(pct)}`,
  );
  const group = useBn("Slow requests", "ধীর অনুরোধ");
  const sliderLabel = useBn("Number of slow requests, 0 to 4 of 20", "ধীর অনুরোধের সংখ্যা, 20টির মধ্যে 0 থেকে 4");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [AGG.x - AGG.w - 10, AGG.y] as const;
  const a2 = [AGG.x + AGG.w + 10, AGG.y] as const;
  const b2 = [DASH.x - DASH.w - 10, DASH.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const state2 = step === 0 ? "idle" : step === 1 ? "request" : "response";
  const avgY = BASE_Y - avg * PER_S;
  const p95Y = BASE_Y - pct * PER_S;
  const lineL = BAR_X0 - 10;
  const lineR = BAR_X0 + REQUESTS * (BAR_W + BAR_GAP) + 5;
  const aggBottom = AGG.y + AGG.w * 1.155 + 22;
  const dashBottom = DASH.y + DASH.w * 1.155 + 22;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={AGG.x} y={AGG.y + AGG.w * 0.75} w={AGG.w * 1.55} active={step === 1} />
        <Tile x={DASH.x} y={DASH.y + DASH.w * 0.75} w={DASH.w * 1.55} active={step === 2 || broken} />

        <Link id="aqm-link-scores" from={a1} to={b1} state={step === 0 ? "request" : "response"} bend={0} />
        <Link id="aqm-link-rows" from={a2} to={b2} state={state2} bend={0} />
        {!reduced && step === 0 ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && (step === 1 || step === 2) ? <Traveller path={path2} colour={step === 1 ? "#d0683a" : "#4f9a58"} /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 22} en="scores 0–1" bn="স্কোর 0–1" />
        {step >= 1 ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 22} en={step === 1 ? "mean · P95" : "1 row"} bn={step === 1 ? "গড় · P95" : "1টি সারি"} tone={step >= 2 ? "green" : "paper"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 84} en="eval run" bn="eval run" tone="green" />

        <IsoCube x={AGG.x} y={AGG.y} w={AGG.w} tone="yellow" icon="level" active={step === 1} dim={step < 1} lines={[<SvgT key="a" en="Aggregate" bn="একত্র" />, <SvgT key="b" en="mean / P95" bn="গড় / P95" />]} />
        {step >= 1 && step <= 2 ? <Pill className="dts-hop" x={AGG.x} y={AGG.y - AGG.w * 1.155 - 18} en={`mean score ${MEAN_SCORE}`} bn={`গড় স্কোর ${MEAN_SCORE}`} /> : null}
        {step >= 1 && step <= 2 ? <Pill className="dts-hop" x={AGG.x} y={aggBottom} en={`rate = 1 - ${MEAN_SCORE} = ${hallucinationRate()}`} bn={`রেট = 1 - ${MEAN_SCORE} = ${hallucinationRate()}`} tone="green" /> : null}
        {showCost ? <Pill className="dts-hop" x={AGG.x} y={aggBottom + 6} en={`${INPUT_TOKENS} in · ${OUTPUT_TOKENS} out tokens`} bn={`${INPUT_TOKENS} in · ${OUTPUT_TOKENS} out টোকেন`} /> : null}
        {showCost ? <Pill className="dts-hop" x={AGG.x} y={aggBottom + 38} en={`cost $${costUsd()}`} bn={`খরচ $${costUsd()}`} tone="green" /> : null}

        <IsoCube x={DASH.x} y={DASH.y} w={DASH.w} tone={broken ? "violet" : "blue"} icon="db" active={step >= 2} dim={step < 2} lines={[<SvgT key="a" en="Dashboard" bn="ড্যাশবোর্ড" />, <SvgT key="b" en="stored rows" bn="জমা সারি" />]} />
        {step >= 2 ? <Pill className="dts-hop" x={DASH.x} y={DASH.y - DASH.w * 1.155 - 18} en={broken ? "no version tag" : "model + prompt"} bn={broken ? "ভার্সন ট্যাগ নেই" : "মডেল + প্রম্পট"} tone={broken ? "paper" : "green"} /> : null}
        {step === 2 ? <Pill className="dts-hop" x={DASH.x} y={dashBottom} en="date · metric · value" bn="তারিখ · মেট্রিক · মান" /> : null}
        {broken ? <Pill className="dts-hop" x={DASH.x} y={dashBottom} en="cause unknown" bn="কারণ অজানা" /> : null}

        {showBars ? (
          <g>
            <polygon points={`${lineL - 10},${BASE_Y + 2} ${lineR + 10},${BASE_Y + 2} ${lineR + 2},${BASE_Y + 16} ${lineL - 2},${BASE_Y + 16}`} fill="#dfeccb" fillOpacity="0.5" stroke="#b2d491" strokeWidth="1.5" strokeLinejoin="round" />
            {bars.map((value, i) => {
              const x = BAR_X0 + i * (BAR_W + BAR_GAP);
              const h = value * PER_S;
              const hot = showP95 && isSlow(slow, i);
              return (
                <g key={i}>
                  <polygon points={`${x + BAR_W},${BASE_Y - h} ${x + BAR_W + 5},${BASE_Y - h - 3} ${x + BAR_W + 5},${BASE_Y - 3} ${x + BAR_W},${BASE_Y}`} fill={hot ? "#a8503a" : "#bfae96"} stroke="#46413b" strokeWidth="1" strokeLinejoin="round" />
                  <polygon points={`${x},${BASE_Y - h} ${x + 5},${BASE_Y - h - 3} ${x + BAR_W + 5},${BASE_Y - h - 3} ${x + BAR_W},${BASE_Y - h}`} fill="#fffaf2" stroke="#46413b" strokeWidth="1" strokeLinejoin="round" />
                  <rect x={x} y={BASE_Y - h} width={BAR_W} height={h} fill={hot ? "#d0683a" : "#e3d8c8"} stroke="#46413b" strokeWidth="1.4" />
                </g>
              );
            })}
            {showAvg ? <line x1={lineL} y1={avgY} x2={lineR} y2={avgY} stroke="#4f9a58" strokeWidth="3" strokeDasharray="7 5" /> : null}
            {showP95 ? <line x1={lineL} y1={p95Y} x2={lineR} y2={p95Y} stroke="#d0683a" strokeWidth="3" /> : null}
            {showAvg ? <Pill x={730} y={avgY} en={`Average ${secs(avg)}`} bn={`গড় ${secs(avg)}`} tone="green" /> : null}
            {showP95 ? <Pill x={72} y={p95Y} en={`P95 ${secs(pct)}`} bn={`P95 ${secs(pct)}`} /> : null}
            <Pill x={400} y={BASE_Y + 36} en={`${REQUESTS} requests · latency`} bn={`${REQUESTS}টি অনুরোধ · latency`} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label>
          <T en="Slow requests" bn="ধীর অনুরোধ" />{" "}
          <input
            type="range"
            min={0}
            max={MAX_SLOW}
            step={1}
            value={slow}
            aria-label={sliderLabel}
            onChange={(e) => {
              const value = Number(e.target.value);
              setSlow(value);
              onLive(value);
            }}
          />{" "}
          <span>{slow} / {REQUESTS}</span>
        </label>
      </div>
    </div>
  );
}
