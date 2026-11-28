"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  ABORT_LIMIT_MS,
  DEFAULT_LIMIT_MS,
  DELAY_ABORT_EVAL_S,
  DURATION_S,
  LIMIT_MAX_MS,
  LIMIT_MIN_MS,
  LIMIT_STEP_MS,
  SAMPLES,
  abortSecond,
  clampLimit,
  runningP99,
  verdictAt,
} from "@/lib/visuals/k6-thresholds";
import { Glyph, IsoDefs, Pill, SvgT, Tile } from "./iso";
import type { StageProps } from "./StepVisual";

const LEFT = 110;
const RIGHT = 540;
const TOP = 76;
const BOTTOM = 350;
const GAUGE_X = 660;
const GAUGE_W = 38;

const INK = "#1d1b18";
const EDGE = "#46413b";
const RUST = "#d0683a";
const GREEN = "#4f9a58";
const RED = "#c2402f";

const xOf = (t: number) => LEFT + (t / DURATION_S) * (RIGHT - LEFT);
const yOf = (ms: number) => BOTTOM - (Math.min(ms, LIMIT_MAX_MS) / LIMIT_MAX_MS) * (BOTTOM - TOP);

const mark = (pass: boolean) => (pass ? "✓" : "✗");

/** The dots of one run, the p(99) gauge, and the limit line of the k6 thresholds visual. */
export function K6ThresholdsStage({ step, reduced, onLive }: StageProps) {
  const [limitState, setLimit] = useState(DEFAULT_LIMIT_MS);
  const aborting = step === 5;
  const limit = aborting ? ABORT_LIMIT_MS : limitState;
  const stop = aborting ? abortSecond(ABORT_LIMIT_MS) : null;
  const shownUntil = stop ?? DURATION_S;
  const v = verdictAt(limit, shownUntil);
  const full = verdictAt(limit);
  const showP99 = step >= 1 && step !== 4;
  const showLimit = step >= 2;
  const verdictColor = v.pass ? GREEN : RED;
  const transition = reduced ? undefined : "y 300ms ease, height 300ms ease, fill 300ms ease, stroke 300ms ease";
  const lineTransition = reduced ? undefined : "stroke 300ms ease";
  const running = runningP99();
  const path = running.map((r, i) => `${i === 0 ? "M" : "L"}${xOf(r.t).toFixed(1)},${yOf(r.value).toFixed(1)}`).join(" ");
  const gaugeTop = yOf(Math.min(v.value, LIMIT_MAX_MS));
  const showGauge = step >= 1;
  const limitY = yOf(limit);
  const label = useBn("Request times of one run, the p(99) value, and the limit line", "একটা run-এর request-এর সময়, p(99) মান আর limit রেখা");
  const sliderLabel = useBn("p(99) limit in milliseconds", "p(99) limit, millisecond-এ");
  const groupLabel = useBn("Limit", "Limit");
  const p99Below = limit < v.value && showLimit;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={315} y={400} w={240} />
        <Tile x={GAUGE_X + GAUGE_W / 2} y={400} w={80} active={showGauge && showLimit} />

        {/* the chart board */}
        <rect x={51.5} y={30.5} width={530} height={372} rx={12} fill={INK} opacity={0.18} />
        <rect x={50} y={28} width={530} height={372} rx={12} fill="#fffaf2" stroke={INK} strokeWidth={2} />
        <line x1={LEFT} y1={BOTTOM} x2={RIGHT} y2={BOTTOM} stroke={EDGE} strokeWidth={1.5} />
        <line x1={LEFT} y1={TOP} x2={LEFT} y2={BOTTOM} stroke={EDGE} strokeWidth={1.5} />
        {[0, 400, 800].map((ms) => (
          <g key={ms}>
            <line x1={LEFT} y1={yOf(ms)} x2={RIGHT} y2={yOf(ms)} stroke="#e3d8c8" strokeWidth={1} strokeDasharray="3 5" />
            <text x={LEFT - 8} y={yOf(ms) + 4} textAnchor="end" fontSize={11} fill="#34302b">
              {ms}
            </text>
          </g>
        ))}
        {[0, 10, 20, 30].map((t) => (
          <text key={t} x={xOf(t)} y={BOTTOM + 16} textAnchor="middle" fontSize={11} fill="#34302b">
            {t}s
          </text>
        ))}
        <text x={LEFT} y={BOTTOM + 38} fontSize={12} fill="#34302b">
          <SvgT en="http_req_duration (ms)" bn="http_req_duration (ms)" />
        </text>

        {/* abortOnFail: the delay zone, and the stop */}
        {aborting ? (
          <g>
            <rect x={xOf(0)} y={TOP} width={xOf(DELAY_ABORT_EVAL_S) - xOf(0)} height={BOTTOM - TOP} fill="#dfeccb" opacity={0.7} />
            <text x={xOf(0) + 4} y={TOP + 16} fontSize={12} fill="#34302b">
              <SvgT en={`delay ${DELAY_ABORT_EVAL_S}s`} bn={`দেরি ${DELAY_ABORT_EVAL_S}s`} />
            </text>
            {stop !== null ? (
              <g>
                <line x1={xOf(stop)} y1={TOP} x2={xOf(stop)} y2={BOTTOM} stroke={RED} strokeWidth={3} />
                <text x={xOf(stop) + 6} y={TOP + 16} fontSize={12} fontWeight={700} fill={RED}>
                  <SvgT en="abort" bn="থামল" />
                </text>
              </g>
            ) : null}
          </g>
        ) : null}

        {/* the running p(99), judged only at the end */}
        {step === 4 ? (
          <g>
            <path d={path} fill="none" stroke={RUST} strokeWidth={3} strokeLinejoin="round" />
            <circle cx={xOf(DURATION_S)} cy={yOf(running[running.length - 1].value)} r={6} fill={verdictColor} stroke="#fffaf2" strokeWidth={2} />
          </g>
        ) : null}

        {/* the request dots */}
        {SAMPLES.filter((s) => s.t <= shownUntil).map((s, i) => (
          <circle key={i} cx={xOf(s.t)} cy={yOf(s.ms)} r={3} fill={EDGE} opacity={step === 4 ? 0.3 : 0.85} />
        ))}

        {/* the p(99) line */}
        {showP99 ? <line x1={LEFT} y1={yOf(v.value)} x2={RIGHT} y2={yOf(v.value)} stroke={RUST} strokeWidth={2.5} strokeDasharray="6 4" /> : null}
        {showP99 ? (
          <text x={RIGHT - 4} y={yOf(v.value) + (p99Below ? 16 : -6)} textAnchor="end" fontSize={12} fontWeight={700} fill={RUST}>
            <SvgT en={`p(99) ${v.value}`} bn={`p(99) ${v.value}`} />
          </text>
        ) : null}

        {/* the limit line */}
        {showLimit ? (
          <g>
            <line x1={LEFT} y1={limitY} x2={RIGHT} y2={limitY} stroke={verdictColor} strokeWidth={3} style={{ transition: lineTransition }} />
            <text x={LEFT + 6} y={limitY + (limit > 700 ? 16 : -6)} fontSize={12} fontWeight={700} fill={verdictColor}>
              <SvgT en={`limit ${limit}`} bn={`limit ${limit}`} />
            </text>
          </g>
        ) : null}

        {/* header pill: the verdict, the time it is judged, or the exit code */}
        {step >= 2 && step !== 4 && step !== 6 ? <Pill className="dts-hop" x={175} y={52} en={`${mark(v.pass)} p(99)<${limit}`} bn={`${mark(v.pass)} p(99)<${limit}`} tone={v.pass ? "green" : "paper"} /> : null}
        {step === 4 && full ? <Pill className="dts-hop" x={175} y={52} en={`${mark(full.pass)} at ${DURATION_S} s`} bn={`${mark(full.pass)} ${DURATION_S} s-এ`} tone={full.pass ? "green" : "paper"} /> : null}
        {step === 6 ? <Pill className="dts-hop" x={175} y={52} en={`exit ${full.exitCode}`} bn={`exit ${full.exitCode}`} tone={full.pass ? "green" : "paper"} /> : null}
        {step === 6 ? <Glyph name={full.pass ? "tick" : "change"} x={265} y={52} size={22} colour={full.pass ? GREEN : RED} /> : null}

        {/* the gauge */}
        {showGauge ? (
          <g>
            <rect x={GAUGE_X + 2.5} y={TOP + 4} width={GAUGE_W} height={BOTTOM - TOP} rx={5} fill={INK} opacity={0.18} />
            <rect x={GAUGE_X} y={TOP} width={GAUGE_W} height={BOTTOM - TOP} rx={5} fill="#f4ece0" stroke={EDGE} strokeWidth={2.2} />
            <rect x={GAUGE_X + 2} y={gaugeTop} width={GAUGE_W - 4} height={Math.max(0, BOTTOM - gaugeTop - 2)} rx={3} fill={RUST} opacity={0.9} style={{ transition }} />
            <rect x={GAUGE_X} y={TOP} width={GAUGE_W} height={BOTTOM - TOP} rx={5} fill="none" stroke={EDGE} strokeWidth={2.2} />
            {showLimit ? <line x1={GAUGE_X - 8} y1={limitY} x2={GAUGE_X + GAUGE_W + 8} y2={limitY} stroke={verdictColor} strokeWidth={4} strokeLinecap="round" style={{ transition: lineTransition }} /> : null}
            <Pill x={GAUGE_X + GAUGE_W / 2} y={48} en="p(99)" bn="p(99)" />
            <Pill className="dts-hop" x={GAUGE_X + GAUGE_W / 2} y={462} en={`${v.value} ms`} bn={`${v.value} ms`} tone={showLimit && v.pass ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>

      {step === 3 || step === 6 ? (
        <div className="dts-controls" role="group" aria-label={groupLabel}>
          <label htmlFor="k6-threshold-limit" className="shrink-0">
            <T en="Limit (ms)" bn="Limit (ms)" />
          </label>
          <input
            id="k6-threshold-limit"
            type="range"
            aria-label={sliderLabel}
            min={LIMIT_MIN_MS}
            max={LIMIT_MAX_MS}
            step={LIMIT_STEP_MS}
            value={limitState}
            onChange={(e) => {
              const next = clampLimit(Number(e.target.value));
              setLimit(next);
              onLive(next);
            }}
            className="min-w-0 flex-1"
          />
          <span className="w-14 shrink-0 text-right tabular-nums">{limitState} ms</span>
        </div>
      ) : null}
    </div>
  );
}
