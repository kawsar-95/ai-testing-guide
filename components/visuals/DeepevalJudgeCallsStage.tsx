"use client";

import { useState } from "react";
import { useBn } from "@/components/i18n/useBn";
import { CASES, CLAIMS, DEFAULT_TENTHS, THRESHOLD_MAX_TENTHS, THRESHOLD_MIN_TENTHS, callsPerCase, faithfulnessCalls, judgeCalls, passes, scoreAt, thresholdFromTenths } from "@/lib/visuals/deepeval-judge-calls";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const INK = "#1d1b18";
const EDGE = "#46413b";
const RUST = "#d0683a";
const GREEN = "#4f9a58";

type Pt = readonly [number, number];
const LAPTOP: Pt = [105, 370];
const CASE = { x: 290, y: 270, w: 56 };
const METRIC = { x: 470, y: 165, w: 52 };
const JUDGE = { x: 690, y: 290, w: 56 };
const GAUGE = { x: 395, y: 290, w: 180, h: 24 };

/** A point on the edge of a shape, on the line toward another point. */
function edge(from: Pt, toward: Pt, r: number): Pt {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}
function midLabel(a: Pt, b: Pt): Pt {
  return [Math.round(((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09) * 100) / 100];
}

const CASE_C: Pt = [CASE.x, CASE.y];
const METRIC_C: Pt = [METRIC.x, METRIC.y];
const JUDGE_C: Pt = [JUDGE.x, JUDGE.y];

const FIELDS = [
  { id: "input", step: 0 },
  { id: "actual_output", step: 0 },
  { id: "context", step: 0 },
  { id: "retrieval_context", step: 6 },
] as const;

/** One test: a test case, a metric, a judge, a score against a threshold; then many cases and many calls. */
export function DeepevalJudgeCallsStage({ step, reduced, onLive }: StageProps) {
  const [tenths, setTenths] = useState(DEFAULT_TENTHS);
  const threshold = thresholdFromTenths(tenths);
  const score = scoreAt(step);
  const ok = passes(score, threshold);
  const heavy = step === 6;
  const returning = step >= 3;
  const calls = judgeCalls(step);
  const perCase = callsPerCase(step);
  const showCalls = step === 5 || step === 6;
  const readField = step === 6 ? "retrieval_context" : step >= 1 ? "context" : "";

  const label = useBn("A test case goes to a metric, a judge model scores it, and the score is compared with the threshold", "একটা test case metric-এ যায়, জাজ model স্কোর দেয়, আর স্কোর threshold-এর সাথে মেলানো হয়");
  const group = useBn("Threshold", "থ্রেশহোল্ড");
  const sliderLabel = useBn("Threshold, from 0.1 to 0.9", "থ্রেশহোল্ড, 0.1 থেকে 0.9");
  const sliderText = useBn("Threshold", "থ্রেশহোল্ড");

  const aLM = edge(LAPTOP, CASE_C, 62);
  const bLM = edge(CASE_C, LAPTOP, CASE.w + 10);
  const aMC = edge(CASE_C, METRIC_C, CASE.w + 10);
  const bMC = edge(METRIC_C, CASE_C, METRIC.w + 10);
  const aMJ = edge(METRIC_C, JUDGE_C, METRIC.w + 10);
  const bMJ = edge(JUDGE_C, METRIC_C, JUDGE.w + 10);
  const links = [
    { id: "deepeval-link-case", a: aLM, b: bLM, on: true, active: step === 0 },
    { id: "deepeval-link-metric", a: aMC, b: bMC, on: step >= 1, active: step === 1 },
    { id: "deepeval-link-judge", a: aMJ, b: bMJ, on: step >= 2, active: step >= 2 },
  ];
  const judgeMid = midLabel(aMJ, bMJ);
  const barFill = Math.round(GAUGE.w * score * 100) / 100;
  const markX = Math.round((GAUGE.x + (GAUGE.w * tenths) / 10) * 100) / 100;
  const verdictColour = ok ? GREEN : RUST;
  const gaugeMid = GAUGE.x + GAUGE.w / 2;
  const thText = `${threshold}`;
  const cmp = `${score} ${ok ? "≥" : "<"} ${thText}`;
  const metricName = heavy ? "Faithfulness" : "Hallucination";
  const transition = reduced ? undefined : "width 300ms ease, fill 300ms ease";
  const markTransition = reduced ? undefined : "stroke 300ms ease";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP[0]} y={LAPTOP[1] + 38} w={104} active={step === 0 || step === 4} />
        <Tile x={CASE.x} y={CASE.y + CASE.w * 0.75} w={CASE.w * 1.55} active={step <= 1} />
        <Tile x={METRIC.x} y={METRIC.y + METRIC.w * 0.75} w={METRIC.w * 1.55} active={step === 1 || step === 3} />
        <Tile x={JUDGE.x} y={JUDGE.y + JUDGE.w * 0.75} w={JUDGE.w * 1.55} active={step === 2 || step >= 5} />

        {links.map((l, i) => {
          const back = i === 2 && returning;
          const state = !l.on ? "idle" : back ? "response" : "request";
          const forward = linkPath(l.a, l.b);
          return (
            <g key={l.id}>
              <Link id={l.id} from={l.a} to={l.b} state={state} />
              {!reduced && l.on && l.active ? <Traveller path={forward} reverse={back} colour={back ? GREEN : RUST} /> : null}
            </g>
          );
        })}
        {step >= 2 ? <Pill className="dts-hop" x={judgeMid[0]} y={judgeMid[1]} en={heavy ? `${faithfulnessCalls()} calls` : "1 call"} bn={heavy ? `${faithfulnessCalls()} কল` : "1 কল"} /> : null}

        <IsoLaptop x={LAPTOP[0]} y={LAPTOP[1]} active={step === 0 || step === 4} />
        <Pill x={LAPTOP[0]} y={468} en="test_support.py" bn="test_support.py" tone="green" />
        {step >= 4 ? <Pill className="dts-hop" x={LAPTOP[0]} y={265} en={ok ? "test passed" : "test failed"} bn={ok ? "টেস্ট পাস" : "টেস্ট ব্যর্থ"} tone={ok ? "green" : "paper"} /> : null}

        <IsoCube x={CASE.x} y={CASE.y} w={CASE.w} tone="yellow" icon="db" active={step === 0} lines={[<SvgT key="a" en="LLMTestCase" bn="LLMTestCase" />]} />
        {(step === 5 || step === 6) ? <Pill className="dts-hop" x={CASE.x} y={CASE.y - CASE.w * 1.155 - 18} en={`${CASES} cases`} bn={`${CASES}টা কেস`} /> : null}
        {step === 7 ? <Pill className="dts-hop" x={CASE.x} y={CASE.y - CASE.w * 1.155 - 18} en="bad answer" bn="খারাপ উত্তর" tone="paper" /> : null}
        {FIELDS.filter((f) => step >= f.step).map((f, k) => (
          <Pill key={f.id} className={f.id === readField || step === 0 ? "dts-hop" : undefined} x={CASE.x} y={380 + k * 28} en={f.id} bn={f.id} tone={f.id === readField ? "green" : "paper"} />
        ))}

        <IsoCube x={METRIC.x} y={METRIC.y} w={METRIC.w} tone="violet" icon="level" active={step === 1 || step === 3} dim={step < 1} lines={[<SvgT key="a" en="Metric" bn="মেট্রিক" />, <SvgT key="b" en={metricName} bn={metricName} />]} />
        {step === 1 ? <Pill className="dts-hop" x={METRIC.x} y={METRIC.y - METRIC.w * 1.155 - 18} en="reads context" bn="context পড়ে" tone="green" /> : null}
        {step === 6 ? <Pill className="dts-hop" x={METRIC.x} y={METRIC.y - METRIC.w * 1.155 - 18} en="reads retrieval_context" bn="retrieval_context পড়ে" tone="green" /> : null}

        <IsoCube x={JUDGE.x} y={JUDGE.y} w={JUDGE.w} tone="blue" icon="server" active={step === 2 || step >= 5} dim={step < 2} lines={[<SvgT key="a" en="Judge" bn="জাজ" />, <SvgT key="b" en="model" bn="model" />]} />
        {showCalls ? <Pill className="dts-hop" x={JUDGE.x} y={JUDGE.y + JUDGE.w * 1.155 + 22} en={`judge calls · ${calls}`} bn={`জাজ কল · ${calls}`} tone="green" /> : null}
        {showCalls ? <Pill className="dts-hop" x={JUDGE.x} y={JUDGE.y + JUDGE.w * 1.155 + 54} en={`${CASES} × ${perCase}`} bn={`${CASES} × ${perCase}`} /> : null}

        {heavy ? (
          <g className="dts-hop">
            <Pill x={652} y={62} en={`${CLAIMS} claims`} bn={`${CLAIMS}টা দাবি`} />
            {Array.from({ length: CLAIMS }, (_, i) => (
              <g key={i}>
                <circle cx={592 + i * 28} cy={104} r={9} fill="#fffaf2" stroke={RUST} strokeWidth={2.4} />
                <path d={`M${588 + i * 28} 104l3 3 6-6`} fill="none" stroke={RUST} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
          </g>
        ) : null}

        {step >= 2 ? <Pill className="dts-hop" x={gaugeMid} y={262} en={`score ${score}`} bn={`স্কোর ${score}`} /> : null}
        {step >= 3 ? (
          <g>
            <rect x={GAUGE.x + 2.5} y={GAUGE.y + 4} width={GAUGE.w} height={GAUGE.h} rx={6} fill={INK} opacity={0.18} />
            <rect x={GAUGE.x} y={GAUGE.y} width={GAUGE.w} height={GAUGE.h} rx={6} fill="#f4ece0" stroke={EDGE} strokeWidth={2.2} />
            <rect x={GAUGE.x + 2} y={GAUGE.y + 2} width={Math.max(0, barFill - 4)} height={GAUGE.h - 4} rx={4} fill={verdictColour} opacity={0.85} style={{ transition }} />
            <line x1={markX} y1={GAUGE.y - 8} x2={markX} y2={GAUGE.y + GAUGE.h + 8} stroke={INK} strokeWidth={4} strokeLinecap="round" style={{ transition: markTransition }} />
            <text x={GAUGE.x} y={GAUGE.y + GAUGE.h + 22} textAnchor="middle" fontSize={12} fontWeight={700} fill={INK}>
              <SvgT en="0" bn="0" />
            </text>
            <text x={GAUGE.x + GAUGE.w} y={GAUGE.y + GAUGE.h + 22} textAnchor="middle" fontSize={12} fontWeight={700} fill={INK}>
              <SvgT en="1" bn="1" />
            </text>
            <Pill x={gaugeMid} y={GAUGE.y + GAUGE.h + 54} en={`threshold ${thText}`} bn={`থ্রেশহোল্ড ${thText}`} />
            <Pill className="dts-hop" x={gaugeMid} y={GAUGE.y + GAUGE.h + 88} en={`${cmp} · ${ok ? "pass" : "fail"}`} bn={`${cmp} · ${ok ? "পাস" : "ব্যর্থ"}`} tone={ok ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      {step >= 3 ? (
        <div className="dts-controls" role="group" aria-label={group}>
          <label htmlFor="deepeval-threshold" className="shrink-0">
            {sliderText}
          </label>
          <input
            id="deepeval-threshold"
            type="range"
            aria-label={sliderLabel}
            min={THRESHOLD_MIN_TENTHS}
            max={THRESHOLD_MAX_TENTHS}
            step={1}
            value={tenths}
            onChange={(e) => {
              const next = Math.max(THRESHOLD_MIN_TENTHS, Math.min(THRESHOLD_MAX_TENTHS, Number(e.target.value)));
              setTenths(next);
              onLive(thresholdFromTenths(next));
            }}
            className="min-w-0 flex-1"
          />
          <span className="w-10 shrink-0 text-right tabular-nums">{thText}</span>
        </div>
      ) : null}
    </div>
  );
}
