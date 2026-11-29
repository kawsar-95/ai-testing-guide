"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { K_DEFAULT, K_MAX, K_MIN, P, RUNS, SLOW_SPAN, SPANS, TASKS, TRACE_SECONDS, TRIALS, WRONG_CELLS, WRONG_GRADES, clampK, gradeWrong, passAll, passAt, pct, slowShare, tryOutcomes, type SpanId } from "@/lib/visuals/ai-agents-observability-and-evals";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 85, y: 385 };
const GRADER = { x: 640, y: 390, w: 46 };
const PANEL = { x: 30, y: 80, w: 420, h: 210 };
const BAR_X = 150;
const PX_PER_S = 29;
const ROW_Y: Record<SpanId, number> = { agent: 120, chat1: 165, tool: 210, chat2: 255 };
const BAR_FILL: Record<SpanId, string> = { agent: "#9dbde4", chat1: "#c7b5e6", tool: "#f0c460", chat2: "#c7b5e6" };
const GRID = { x: 493, y: 76, cell: 22, gap: 6, cols: 10 };
const DOTS_X = [521, 577, 633, 689, 745] as const;
const DOT_Y = 202;

/** Bar of the trace, one row: a flat block with a small shadow, like the cubes. */
function SpanBar({ span, hot, y }: { span: (typeof SPANS)[number]; hot: boolean; y: number }) {
  const x = BAR_X + span.start * PX_PER_S;
  const w = span.dur * PX_PER_S;
  const text = `${span.dur} s`;
  const inside = w > 70;
  const right = x + w + 6 + 34 <= PANEL.x + PANEL.w;
  const tx = inside ? x + w / 2 : right ? x + w + 6 : x - 6;
  const anchor = inside ? "middle" : right ? "start" : "end";
  return (
    <g>
      <rect x={x + 2.5} y={y - 13 + 4} width={w} height={26} rx={5} fill="#1d1b18" opacity={0.18} />
      <rect x={x} y={y - 13} width={w} height={26} rx={5} fill={hot ? "#e8a07e" : BAR_FILL[span.id]} stroke={hot ? "#d0683a" : "#46413b"} strokeWidth={hot ? 3 : 2} />
      <text x={tx} y={y + 4.5} textAnchor={anchor} fontSize={12} fontWeight={700} fill="#1d1b18">
        <SvgT en={text} bn={text} />
      </text>
    </g>
  );
}

/** A trace on the left, tries and a grader on the right, and a slider for k. */
export function AiAgentsObservabilityAndEvalsStage({ step, reduced, onLive }: StageProps) {
  const [k, setK] = useState(K_DEFAULT);
  const traceOn = step >= 1;
  const hotTool = step === 2;
  const tasksOn = step >= 3;
  const runsOn = step >= 4;
  const metersOn = step >= 5;
  const outcomes = tryOutcomes(step);
  const wrong = gradeWrong(step);
  const fixed = step >= 7;
  const share = slowShare();
  const atK = passAt(k);
  const allK = passAll(k);

  const label = useBn(
    `Trace of one agent run and an eval with ${TASKS} tasks, step ${step + 1}`,
    `একটা agent run-এর trace আর ${TASKS}টা task-এর eval, ধাপ ${step + 1}`,
  );
  const group = useBn("Trials", "ট্রায়াল");
  const sliderLabel = useBn("Number of trials k", "ট্রায়ালের সংখ্যা k");
  const cardLabelNote = useBn(`${P * 100}% per try (example)`, `প্রতি চেষ্টায় ${P * 100}% (উদাহরণ)`);

  const a = [LAPTOP.x + 85, LAPTOP.y + 6] as const;
  const b = [GRADER.x - GRADER.w - 12, GRADER.y] as const;
  const path = linkPath(a, b, 0);
  const back = step >= 5;
  const mid: readonly [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 24];

  const dotsNote =
    step >= 7
      ? { en: "grader fixed: that try passes", bn: "grader ঠিক: চেষ্টাটা pass" }
      : step === 6
        ? { en: "transcript: right answer, other words", bn: "transcript: সঠিক উত্তর, অন্য শব্দ" }
        : { en: "one task · 5 trials", bn: "একটা task · 5 trial" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={PANEL.x + PANEL.w / 2} y={PANEL.y + PANEL.h / 2} w={225} active={traceOn} />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={GRADER.x} y={GRADER.y + GRADER.w * 0.75} w={GRADER.w * 1.55} active={tasksOn} />

        {/* The trace waterfall */}
        <rect x={PANEL.x + 2.5} y={PANEL.y + 4} width={PANEL.w} height={PANEL.h} rx={10} fill="#1d1b18" opacity={0.18} />
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={10} fill="#fffaf2" stroke="#46413b" strokeWidth={2.2} />
        {SPANS.map((span) => {
          const y = ROW_Y[span.id];
          const indent = span.id === "agent" ? 0 : 10;
          return (
            <g key={span.id}>
              <text x={PANEL.x + 12 + indent} y={y + 4} fontSize={11} fontWeight={600} fill={traceOn ? "#1d1b18" : "#c6bbac"}>
                <SvgT en={span.name} bn={span.name} />
              </text>
              {traceOn ? (
                <SpanBar span={span} hot={hotTool && span.id === SLOW_SPAN} y={y} />
              ) : (
                <rect x={BAR_X + span.start * PX_PER_S} y={y - 13} width={span.dur * PX_PER_S} height={26} rx={5} fill="none" stroke="#c6bbac" strokeWidth={2} strokeDasharray="5 6" />
              )}
            </g>
          );
        })}
        <Pill className="dts-hop" x={PANEL.x + PANEL.w / 2} y={52} en={traceOn ? `trace · ${TRACE_SECONDS} s` : "tracing on · 0 spans"} bn={traceOn ? `trace · ${TRACE_SECONDS} s` : "tracing চালু · 0 span"} tone={traceOn ? "paper" : "green"} />
        {step === 2 ? <Pill className="dts-hop" x={PANEL.x + PANEL.w / 2} y={PANEL.y + PANEL.h + 30} en={`lookup_order: ${share}% of the time`} bn={`lookup_order: সময়ের ${share}%`} tone="green" /> : null}
        {step === 1 ? <Pill className="dts-hop" x={PANEL.x + PANEL.w / 2} y={PANEL.y + PANEL.h + 30} en="4 spans nest in the agent span" bn="4টা span, agent span-এর ভেতরে" /> : null}

        {/* The team and the link to the grader */}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || runsOn} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="team" bn="টিম" tone="green" />
        {tasksOn ? <Link id="obs-link-grader" from={a} to={b} state={back ? "response" : "request"} bend={0} /> : null}
        {tasksOn && !reduced ? <Traveller path={path} reverse={back} colour={back ? "#4f9a58" : "#d0683a"} /> : null}
        {tasksOn ? (
          <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={runsOn ? `${TASKS} × ${TRIALS} = ${RUNS}` : `${TASKS} tasks`} bn={runsOn ? `${TASKS} × ${TRIALS} = ${RUNS}` : `${TASKS}টা task`} />
        ) : null}

        {/* The 30 tasks */}
        {tasksOn ? (
          <g>
            <rect x={482 + 2.5} y={64 + 4} width={302} height={94} rx={10} fill="#1d1b18" opacity={0.18} />
            <rect x={482} y={64} width={302} height={94} rx={10} fill="#fffaf2" stroke="#46413b" strokeWidth={2.2} />
            {Array.from({ length: TASKS }, (_, i) => {
              const col = i % GRID.cols;
              const row = Math.floor(i / GRID.cols);
              const isWrong = WRONG_CELLS.includes(i);
              const flagged = isWrong && step >= 6;
              const fill = flagged ? (fixed ? "#a9d08a" : "#f0c460") : runsOn ? "#cfe3b2" : "#e3d8c8";
              return <rect key={i} x={GRID.x + col * (GRID.cell + GRID.gap)} y={GRID.y + row * (GRID.cell + GRID.gap) + 2} width={GRID.cell} height={GRID.cell - 2} rx={4} fill={fill} stroke={flagged && !fixed ? "#d0683a" : "#46413b"} strokeWidth={flagged ? 2.4 : 1.4} />;
            })}
          </g>
        ) : null}
        {tasksOn ? <Pill className="dts-hop" x={633} y={44} en={`${TASKS} tasks from real tickets`} bn={`আসল ticket থেকে ${TASKS}টা task`} /> : null}

        {/* Five trials of one task */}
        {runsOn ? (
          <g>
            <rect x={482 + 2.5} y={168 + 4} width={302} height={58} rx={10} fill="#1d1b18" opacity={0.18} />
            <rect x={482} y={168} width={302} height={58} rx={10} fill="#fffaf2" stroke="#46413b" strokeWidth={2.2} />
            <text x={494} y={185} fontSize={11} fontWeight={600} fill="#1d1b18">
              <SvgT en={dotsNote.en} bn={dotsNote.bn} />
            </text>
            {DOTS_X.map((x, i) => {
              const ok = outcomes[i] ?? true;
              const flagged = step === 6 && i === 2;
              return (
                <g key={x}>
                  {flagged ? <circle cx={x} cy={DOT_Y} r={18} fill="none" stroke="#e0b040" strokeWidth={3} strokeDasharray="4 4" /> : null}
                  <circle cx={x} cy={DOT_Y} r={13} fill={ok ? "#4f9a58" : "#d0683a"} stroke="#1d1b18" strokeWidth={2} />
                  <text x={x} y={DOT_Y + 5} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fffaf2">{ok ? "✓" : "✗"}</text>
                </g>
              );
            })}
          </g>
        ) : null}

        {/* pass@k and pass^k */}
        {metersOn ? (
          <g>
            <rect x={482 + 2.5} y={234 + 4} width={302} height={66} rx={10} fill="#1d1b18" opacity={0.18} />
            <rect x={482} y={234} width={302} height={66} rx={10} fill="#fffaf2" stroke="#46413b" strokeWidth={2.2} />
            {([
              { y: 249, name: `pass@${k}`, v: atK, fill: "#4f9a58" },
              { y: 279, name: `pass^${k}`, v: allK, fill: "#d0683a" },
            ] as const).map((m) => (
              <g key={m.name}>
                <text x={494} y={m.y + 4.5} fontSize={12} fontWeight={800} fill="#1d1b18">
                  <SvgT en={m.name} bn={m.name} />
                </text>
                <rect x={556} y={m.y - 9} width={170} height={18} rx={5} fill="#e3d8c8" stroke="#46413b" strokeWidth={1.4} />
                <rect x={556} y={m.y - 9} width={Math.max(2, Math.round(m.v * 170 * 100) / 100)} height={18} rx={5} fill={m.fill} stroke="#1d1b18" strokeWidth={1.6} />
                <text x={732} y={m.y + 4} fontSize={11} fontWeight={700} fill="#1d1b18">
                  <SvgT en={pct(m.v)} bn={pct(m.v)} />
                </text>
              </g>
            ))}
          </g>
        ) : null}

        {/* The grader */}
        <IsoCube x={GRADER.x} y={GRADER.y} w={GRADER.w} tone={fixed ? "green" : wrong > 0 ? "yellow" : "violet"} icon="tick" dim={!tasksOn} active={step >= 6} lines={[<SvgT key="a" en="Grader" bn="গ্রেডার" />, <SvgT key="b" en="code-based" bn="code-based" />]} />
        {step >= 6 ? (
          <Pill className="dts-hop" x={GRADER.x} y={322} en={fixed ? "fixed" : `wrong on ${WRONG_GRADES} of ${TASKS}`} bn={fixed ? "ঠিক করা হলো" : `${TASKS}-এর ${WRONG_GRADES}টায় ভুল`} tone={fixed ? "green" : "paper"} />
        ) : null}
        <Pill x={GRADER.x} y={GRADER.y + 80} en="scores the outcome" bn="ফলাফলের score" tone="green" />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Trials k" bn="ট্রায়াল k" />: <strong>{k}</strong> · <span>{cardLabelNote}</span>
          </span>
          <input
            type="range"
            min={K_MIN}
            max={K_MAX}
            step={1}
            value={k}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampK(Number(e.target.value));
              setK(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
