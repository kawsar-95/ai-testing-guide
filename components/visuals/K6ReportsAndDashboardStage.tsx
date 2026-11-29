"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_DURATION,
  DURATION_MAX,
  DURATION_MIN,
  DURATION_STEP,
  MIN_SECONDS,
  OUTPUT_IDS,
  PERIOD_FACTOR,
  PERIOD_S,
  barFraction,
  cleanDuration,
  enabled,
  rawBytes,
  rawRows,
  reportWritten,
  sizeLabel,
  summaryBytes,
  type OutputId,
} from "@/lib/visuals/k6-reports-and-dashboard";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const RUN = { x: 105, y: 245, w: 58 };
const OUT_X = 300;
const OUT_W = 44;
const ROW_Y: Record<OutputId, number> = { handle: 75, dashboard: 190, raw: 305, export: 420 };
const BAR_X = 420;
const BAR_W = 340;
const ICON: Record<OutputId, IconName> = { handle: "steps", dashboard: "globe", raw: "db", export: "download" };
const TONE: Record<OutputId, Tone> = { handle: "violet", dashboard: "blue", raw: "yellow", export: "green" };
const NAME: Record<OutputId, { en: string; bn: string }> = {
  handle: { en: "handleSummary", bn: "handleSummary" },
  dashboard: { en: "web dashboard", bn: "ওয়েব dashboard" },
  raw: { en: "--out json/csv", bn: "--out json/csv" },
  export: { en: "--summary-export", bn: "--summary-export" },
};
/** Heights of the little graph of the dashboard. */
const GRAPH = [6, 11, 8, 14, 10, 15, 12, 7, 14, 9, 15, 11] as const;

/** Pill widths follow Pill in iso.tsx: a left-aligned pill needs its centre. */
function leftCentre(x: number, en: string, bn: string): number {
  return x + (Math.max(en.length, bn.length) * 7.4 + 24) / 2;
}

function anchor(from: readonly [number, number], toward: readonly [number, number], r: number): readonly [number, number] {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}

/** The row an outputs step is about (the one drawn with the thick outline). */
function activeOutput(step: number): OutputId | null {
  if (step === 1 || step === 2) return "handle";
  if (step === 3 || step === 4) return "dashboard";
  if (step === 5) return "raw";
  if (step === 6) return "export";
  return null;
}

/** One finished run with four ways out, and a slider for the run length. */
export function K6ReportsAndDashboardStage({ step, reduced, onLive }: StageProps) {
  const [seconds, setSeconds] = useState(DEFAULT_DURATION);
  const on = enabled(step);
  const active = activeOutput(step);
  const written = reportWritten(seconds);
  const label = useBn("One k6 run and four ways to get the results out", "একটা k6 run আর ফল বের করার চারটা পথ");
  const sliderGroup = useBn("Run length", "run-এর সময়");
  const sliderLabel = useBn("Run length in seconds", "run-এর সময় (সেকেন্ডে)");
  const motion = reduced ? undefined : "width 300ms ease, fill 300ms ease";

  const runPill = { en: `run · ${seconds} s`, bn: `রান · ${seconds} s` };
  const defaultPill = step === 0 ? { en: "default: printed", bn: "ডিফল্ট: ছাপা হয়" } : { en: "default: replaced", bn: "ডিফল্ট: বদলানো" };
  const maths = { en: `${PERIOD_FACTOR} × ${PERIOD_S} s = ${MIN_SECONDS} s`, bn: `${PERIOD_FACTOR} × ${PERIOD_S} s = ${MIN_SECONDS} s` };

  /** What is written beside the bar of each row (null = nothing yet). */
  function sizeText(id: OutputId): { en: string; bn: string } | null {
    if (!on[id]) return null;
    if (id === "handle") return step === 1 ? { en: `summary.json · ${sizeLabel(summaryBytes())}`, bn: `summary.json · ${sizeLabel(summaryBytes())}` } : { en: "stdout + summary.json", bn: "stdout + summary.json" };
    if (id === "dashboard") {
      if (step === 3) return { en: "localhost:5665 · live", bn: "localhost:5665 · লাইভ" };
      return written ? { en: "html-report.html", bn: "html-report.html" } : { en: `skipped: needs > ${MIN_SECONDS} s`, bn: `বাদ: লাগে > ${MIN_SECONDS} s` };
    }
    if (id === "raw") return { en: `${rawRows(seconds)} rows · ${sizeLabel(rawBytes(seconds))}`, bn: `${rawRows(seconds)} সারি · ${sizeLabel(rawBytes(seconds))}` };
    return { en: `export.json · ${sizeLabel(summaryBytes())}`, bn: `export.json · ${sizeLabel(summaryBytes())}` };
  }

  function barWidth(id: OutputId): number {
    if (!on[id] || id === "dashboard") return 0;
    const bytes = id === "raw" ? rawBytes(seconds) : summaryBytes();
    return Math.max(4, Math.round(barFraction(bytes) * (BAR_W - 6) * 100) / 100);
  }

  const showGraph = on.dashboard && (step === 3 || written);
  const runCentre: readonly [number, number] = [RUN.x, RUN.y];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={RUN.x} y={RUN.y + 45} w={90} active={step === 0} />
        {OUTPUT_IDS.map((id) => (
          <Tile key={id} x={OUT_X} y={ROW_Y[id] + OUT_W * 0.75} w={OUT_W * 1.55} active={active === id} />
        ))}

        {OUTPUT_IDS.map((id) => {
          const centre: readonly [number, number] = [OUT_X, ROW_Y[id]];
          const a = anchor(runCentre, centre, RUN.w + 16);
          const b = anchor(centre, runCentre, OUT_W + 14);
          const isOn = on[id];
          return (
            <g key={id}>
              <Link id={`k6rd-link-${id}`} from={a} to={b} state={isOn ? "request" : "idle"} bend={0.06} />
              {isOn && !reduced ? <Traveller path={linkPath(a, b, 0.06)} colour="#d0683a" /> : null}
            </g>
          );
        })}

        <IsoCube
          x={RUN.x}
          y={RUN.y}
          w={RUN.w}
          tone="yellow"
          icon="clock"
          active={step === 0}
          lines={[<SvgT key="a" en="k6 run" bn="k6 run" />, <SvgT key="b" en="data" bn="ডেটা" />]}
        />
        <Pill x={RUN.x} y={150} en={runPill.en} bn={runPill.bn} tone={step >= 4 ? (written ? "green" : "paper") : "paper"} />
        <Pill x={RUN.x} y={355} en={defaultPill.en} bn={defaultPill.bn} tone={step === 0 ? "green" : "paper"} />
        {step >= 4 ? <Pill x={RUN.x} y={395} en={maths.en} bn={maths.bn} tone={written ? "green" : "paper"} /> : null}

        {OUTPUT_IDS.map((id) => {
          const y = ROW_Y[id];
          const isOn = on[id];
          const name = NAME[id];
          const size = sizeText(id);
          const bw = barWidth(id);
          const fill = id === "raw" ? "#d0683a" : "#4f9a58";
          return (
            <g key={id}>
              <IsoCube x={OUT_X} y={y} w={OUT_W} tone={TONE[id]} icon={ICON[id]} active={active === id} dim={!isOn} lines={[]} />
              <Pill x={leftCentre(BAR_X, name.en, name.bn)} y={y - 28} en={name.en} bn={name.bn} tone={isOn ? "green" : "paper"} />
              <rect x={BAR_X} y={y - 9} width={BAR_W} height={18} rx={9} fill="#fffaf2" stroke={isOn ? "#46413b" : "#c6bbac"} strokeWidth={2} strokeDasharray={isOn ? undefined : "5 6"} />
              {bw > 0 ? <rect x={BAR_X + 3} y={y - 6} width={bw} height={12} rx={6} fill={fill} style={{ transition: motion }} /> : null}
              {id === "dashboard" && showGraph
                ? GRAPH.map((h, i) => <rect key={i} x={BAR_X + 14 + i * 27} y={y + 6 - h} width={12} height={h} rx={2} fill="#4f9a58" />)
                : null}
              {size ? <Pill x={leftCentre(BAR_X, size.en, size.bn)} y={y + 28} en={size.en} bn={size.bn} tone={id === "raw" ? "paper" : "green"} /> : null}
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={sliderGroup}>
        <label>
          <T en="Run length" bn="run-এর সময়" /> <output>{seconds} s</output>{" "}
          <input
            type="range"
            min={DURATION_MIN}
            max={DURATION_MAX}
            step={DURATION_STEP}
            value={seconds}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = cleanDuration(Number(e.target.value));
              setSeconds(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
