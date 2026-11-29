"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_DROP, QUALITY_MAX, QUALITY_MIN, QUALITY_STEP, SAMPLE, SAMPLE_RATE, SESSIONS, TRACES_PER_SESSION, THRESHOLD, alerts, cellPasses, clampQuality, fmt, passCount, qualityAt, score, tracesAt } from "@/lib/visuals/ai-observability-loop";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const APP = { x: 95, y: 180 };
const STORE = { x: 365, y: 180, w: 62 };
const EVAL = { x: 620, y: 180, w: 52 };
const ALERT = { x: 620, y: 390, w: 46 };
const COLS = 10;
const CELL_W = 24;
const CELL_H = 16;
const GRID = { x: 60, y: 338 };

/** The loop of the page: trace, sample, eval metric, alert. A slider sets the live quality. */
export function AiObservabilityLoopStage({ step, reduced, onLive }: StageProps) {
  const [quality, setQuality] = useState(DEFAULT_DROP);
  const q = qualityAt(step, quality);
  const pass = passCount(q);
  const s = score(q);
  const fires = step >= 6 && alerts(s);
  const scored = step >= 4;
  const sampled = step >= 3;
  const traces = tracesAt(step);
  const scoreText = fmt(s);
  const lineText = fmt(THRESHOLD);

  const label = useBn(
    `Observability loop, step ${step + 1}: ${traces} traces, sample ${SAMPLE}, score ${scoreText}`,
    `অবজার্ভেবিলিটি লুপ, ধাপ ${step + 1}: ${traces} ট্রেস, স্যাম্পল ${SAMPLE}, স্কোর ${scoreText}`,
  );
  const group = useBn("Live quality", "live মান (quality)");
  const sliderLabel = useBn("Quality after the drop, percent", "ড্রপের পরে মান, শতাংশ");

  const a1 = [APP.x + 92, APP.y + 4] as const;
  const b1 = [STORE.x - STORE.w - 10, STORE.y] as const;
  const a2 = [STORE.x + STORE.w + 10, STORE.y] as const;
  const b2 = [EVAL.x - EVAL.w - 10, EVAL.y] as const;
  const a3 = [EVAL.x, EVAL.y + EVAL.w * 1.155 + 10] as const;
  const b3 = [ALERT.x, ALERT.y - ALERT.w * 1.155 - 10] as const;
  const p1 = linkPath(a1, b1, 0);
  const p2 = linkPath(a2, b2, 0);
  const p3 = linkPath(a3, b3, 0);
  const state2 = sampled ? "request" : "idle";
  const state3 = scored ? (fires ? "request" : "response") : "idle";
  const sessionRects = Array.from({ length: TRACES_PER_SESSION }, (_, i) => STORE.x - 80 + i * 42);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={APP.x} y={APP.y + 28} w={104} active={step <= 1} />
        <Tile x={STORE.x} y={STORE.y + STORE.w * 0.75} w={STORE.w * 1.55} active={step <= 3} />
        <Tile x={EVAL.x} y={EVAL.y + EVAL.w * 0.75} w={EVAL.w * 1.55} active={step === 4} />
        <Tile x={ALERT.x} y={ALERT.y + ALERT.w * 0.75} w={ALERT.w * 1.55} active={step >= 5} />

        <Link id="obs-link-trace" from={a1} to={b1} state="request" bend={0} />
        <Link id="obs-link-sample" from={a2} to={b2} state={state2} bend={0} />
        <Link id="obs-link-alert" from={a3} to={b3} state={state3} bend={0} />
        {!reduced && step <= 3 ? <Traveller path={p1} colour="#d0683a" /> : null}
        {!reduced && step === 3 ? <Traveller path={p2} colour="#d0683a" /> : null}
        {!reduced && step === 4 ? <Traveller path={p3} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 24} en={step >= 2 ? "× 1000" : "trace"} bn={step >= 2 ? "× 1000" : "ট্রেস"} />
        {sampled ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en={`sample ${Math.round(SAMPLE_RATE * 100)}%`} bn={`স্যাম্পল ${Math.round(SAMPLE_RATE * 100)}%`} /> : null}
        {scored ? <Pill className="dts-hop" x={a3[0]} y={(a3[1] + b3[1]) / 2} en={`score ${scoreText}`} bn={`স্কোর ${scoreText}`} tone={fires ? "paper" : "green"} /> : null}

        <IsoLaptop x={APP.x} y={APP.y} active={step <= 1} />
        <Pill x={APP.x} y={APP.y + 92} en="your app" bn="আপনার অ্যাপ" tone="green" />

        <IsoCube x={STORE.x} y={STORE.y} w={STORE.w} tone="blue" icon="db" active={step <= 3} lines={[<SvgT key="a" en="Phoenix" bn="Phoenix" />, <SvgT key="b" en="LangFuse" bn="LangFuse" />]} />
        {step === 2 ? <Pill className="dts-hop" x={STORE.x} y={STORE.y - STORE.w * 1.155 - 18} en={`session · ${TRACES_PER_SESSION} traces`} bn={`সেশন · ${TRACES_PER_SESSION} ট্রেস`} tone="green" /> : null}
        {step === 0 ? <Pill className="dts-hop" x={STORE.x} y={STORE.y + 98} en="trace · 1" bn="ট্রেস · 1" /> : null}
        {step === 1 ? (
          <g>
            <Pill className="dts-hop" x={STORE.x} y={STORE.y + 98} en="trace" bn="ট্রেস" />
            <Pill className="dts-hop" x={STORE.x - 52} y={STORE.y + 128} en="retrieve" bn="রিট্রিভ" tone="green" />
            <Pill className="dts-hop" x={STORE.x + 56} y={STORE.y + 128} en="model call" bn="মডেল কল" tone="green" />
          </g>
        ) : null}
        {step === 2 ? (
          <g>
            <rect x={STORE.x - 100} y={STORE.y + 84} width={200} height={34} rx={10} fill="none" stroke="#4f9a58" strokeWidth={2} strokeDasharray="5 5" />
            {sessionRects.map((rx, i) => (
              <rect key={i} x={rx} y={STORE.y + 91} width={36} height={20} rx={5} fill="#fffaf2" stroke="#1d1b18" strokeWidth={1.8} />
            ))}
            <Pill className="dts-hop" x={STORE.x} y={STORE.y + 138} en={`${SESSIONS} sessions`} bn={`${SESSIONS}টি সেশন`} />
          </g>
        ) : null}
        {step >= 3 ? <Pill className="dts-hop" x={STORE.x} y={STORE.y + 98} en={`${traces} traces`} bn={`${traces} ট্রেস`} /> : null}

        <IsoCube x={EVAL.x} y={EVAL.y} w={EVAL.w} tone="violet" icon="level" dim={!sampled} active={step === 4} lines={[<SvgT key="a" en="Eval" bn="Eval" />, <SvgT key="b" en="metric" bn="মেট্রিক" />]} />
        {step >= 4 ? <Pill className="dts-hop" x={EVAL.x} y={EVAL.y - EVAL.w * 1.155 - 18} en="same eval metric" bn="একই eval মেট্রিক" /> : null}

        <IsoCube x={ALERT.x} y={ALERT.y} w={ALERT.w} tone={fires ? "yellow" : "green"} icon="clock" dim={step < 5} active={step >= 5} lines={[<SvgT key="a" en="Alert" bn="অ্যালার্ট" />, <SvgT key="b" en={fires ? "FIRES" : step >= 5 ? "quiet" : "off"} bn={fires ? "বাজছে" : step >= 5 ? "চুপ" : "বন্ধ"} />]} />
        {step >= 5 ? <Pill className="dts-hop" x={ALERT.x} y={ALERT.y + ALERT.w * 1.155 + 22} en={`${scoreText} ${fires ? "<" : "≥"} ${lineText}`} bn={`${scoreText} ${fires ? "<" : "≥"} ${lineText}`} tone={fires ? "paper" : "green"} /> : null}

        {/* The sample: one cell for each sampled trace. */}
        {sampled ? (
          <g>
            <text x={GRID.x} y={GRID.y - 10} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`sample · ${SAMPLE} traces`} bn={`স্যাম্পল · ${SAMPLE} ট্রেস`} />
              {scored ? <SvgT en={` · ${pass} pass`} bn={` · ${pass} পাস`} /> : null}
            </text>
            {Array.from({ length: SAMPLE }, (_, i) => {
              const x = GRID.x + (i % COLS) * (CELL_W + 4);
              const y = GRID.y + Math.floor(i / COLS) * (CELL_H + 4);
              const ok = cellPasses(i, pass);
              return <rect key={i} x={x} y={y} width={CELL_W} height={CELL_H} rx={4} fill={scored ? (ok ? "#4f9a58" : "#d0683a") : "#fffaf2"} stroke={scored ? "#46413b" : "#1d1b18"} strokeWidth={1.5} style={reduced ? undefined : { transition: "fill 300ms ease" }} />;
            })}
            <text x={GRID.x + COLS * (CELL_W + 4) + 8} y={GRID.y + 36} fontSize="12" fill="#34302b">
              <SvgT en={scored ? "green pass · orange fail" : "not scored yet"} bn={scored ? "সবুজ পাস · কমলা ফেল" : "এখনো স্কোর হয়নি"} />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label>
          <T en="Quality after the drop" bn="ড্রপের পরে মান (quality)" />: <strong>{clampQuality(quality)}%</strong>{" "}
          <input
            type="range"
            min={QUALITY_MIN}
            max={QUALITY_MAX}
            step={QUALITY_STEP}
            value={quality}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampQuality(Number(e.target.value));
              setQuality(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
