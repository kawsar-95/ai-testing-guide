"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { A, B_DEFAULT, B_MAX, B_MIN, B_STEP, M, WEIGHTS, bFor, estimate, fmt, numerator, rangeHigh, rangeLow, sd, DIVISOR } from "@/lib/visuals/fundamentals-planning";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

// The days axis: day 0 at AX0, day B_MAX at AX1.
const AX0 = 80;
const AX1 = 720;
const AXIS_Y = 384;
const BAR_H = 80;
const UNIT = 7; // half width of a bar for weight 1
const dayX = (d: number): number => Math.round((AX0 + (d * (AX1 - AX0)) / B_MAX) * 100) / 100;
const TICKS = [0, 2, 4, 6, 8, 10, 12];

const BIG = { x: 200, y: 240, w: 66 };
const SMALLS: readonly Pt[] = [[440, 215], [550, 245], [660, 215]];
const SMALL_W = 38;
const TASK = { x: 110, y: 150, w: 40 };
const E_Y = 155;
const E_W = 30;

type Tint = { top: string; left: string; right: string };
const TINT = {
  a: { top: "#eaf4d8", left: "#a9d08a", right: "#86b768" },
  m: { top: "#fff1c4", left: "#f0c460", right: "#d9a73c" },
  b: { top: "#f6d3c0", left: "#e59a73", right: "#d0683a" },
} satisfies Record<string, Tint>;

/** An isometric bar standing on the axis. (x, base) is the middle of its foot. */
function Bar({ x, base, hw, h, tint, active }: { x: number; base: number; hw: number; h: number; tint: Tint; active: boolean }) {
  const top = base - h;
  const q = hw / 2;
  const stroke = "#46413b";
  const sw = active ? 3 : 2;
  return (
    <g>
      <polygon points={`${x - hw},${base} ${x},${base + q} ${x + hw},${base} ${x + hw},${base + 3} ${x},${base + q + 3} ${x - hw},${base + 3}`} fill="#1d1b18" opacity="0.15" transform="translate(2 3)" />
      <polygon points={`${x - hw},${top} ${x},${top + q} ${x},${base + q} ${x - hw},${base}`} fill={tint.left} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={`${x},${top + q} ${x + hw},${top} ${x + hw},${base} ${x},${base + q}`} fill={tint.right} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={`${x},${top - q} ${x + hw},${top} ${x},${top + q} ${x - hw},${top}`} fill={tint.top} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
}

/** A point on the edge of a cube, on the line toward another point. */
function edge(c: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((c[0] + (dx / len) * r) * 100) / 100, Math.round((c[1] + (dy / len) * r) * 100) / 100];
}

/** Three bars (a, m, b) on a days axis, a cube for E and a band for E ± SD. */
export function FundamentalsPlanningStage({ step, reduced, onLive }: StageProps) {
  const [b, setB] = useState(B_DEFAULT);
  const label = useBn("Three-point estimate: bars a, m and b on a days axis, with E and its error band", "তিন-পয়েন্ট এস্টিমেট: দিনের অক্ষে a, m ও b বার, সঙ্গে E ও তার ত্রুটির ব্যান্ড");
  const group = useBn("Worst case b", "খারাপ কেস b");
  const sliderLabel = useBn("Worst case b in days", "দিনে খারাপ কেস b");

  const bNow = bFor(b);
  const e = estimate(bNow);
  const s = sd(bNow);
  const low = rangeLow(bNow);
  const high = rangeHigh(bNow);
  const ex = dayX(e);
  const showSplit = step === 0;
  const showA = step >= 1;
  const showM = step >= 2;
  const showB = step >= B_STEP;
  const showE = step >= 4;
  const showBand = step >= 5;

  const bigEdge = (to: Pt): Pt => edge([BIG.x, BIG.y], BIG.w + 12, to);
  const smallEdge = (c: Pt): Pt => edge(c, SMALL_W + 10, [BIG.x, BIG.y]);

  const taskA = edge([TASK.x, TASK.y], TASK.w + 10, [ex, E_Y]);
  const eA = edge([ex, E_Y], E_W + 8, [TASK.x, TASK.y]);

  const note: { en: string; bn: string } =
    step === 0
      ? { en: "small tasks: more accurate", bn: "ছোট কাজ: বেশি সঠিক" }
      : step === 1
        ? { en: `best case a = ${A} days`, bn: `সেরা কেস a = ${A} দিন` }
        : step === 2
          ? { en: `likely case m = ${M} days`, bn: `সম্ভাব্য কেস m = ${M} দিন` }
          : step === 3
            ? { en: `worst case b = ${bNow} days`, bn: `খারাপ কেস b = ${bNow} দিন` }
            : step === 4
              ? { en: `(${A} + ${WEIGHTS[1]}×${M} + ${bNow}) ÷ ${DIVISOR} = ${fmt(e)}`, bn: `(${A} + ${WEIGHTS[1]}×${M} + ${bNow}) ÷ ${DIVISOR} = ${fmt(e)}` }
              : step === 5
                ? { en: `E ± SD = ${fmt(low)} to ${fmt(high)} days`, bn: `E ± SD = ${fmt(low)} থেকে ${fmt(high)} দিন` }
                : { en: `b = ${bNow}: E ${fmt(e)} ± ${fmt(s)}`, bn: `b = ${bNow}: E ${fmt(e)} ± ${fmt(s)}` };
  const sum = numerator(bNow);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* Step 0: one big task split into three small tasks. */}
        {showSplit ? (
          <>
            <Tile x={BIG.x} y={BIG.y + BIG.w * 0.75} w={BIG.w * 1.55} active />
            {SMALLS.map((c, i) => (
              <Tile key={i} x={c[0]} y={c[1] + SMALL_W * 0.75} w={SMALL_W * 1.55} active />
            ))}
            {SMALLS.map((c, i) => {
              const from = bigEdge(c);
              const to = smallEdge(c);
              return (
                <g key={i}>
                  <Link id={`plan-split-${i}`} from={from} to={to} state="request" />
                  {!reduced ? <Traveller path={linkPath(from, to)} colour="#d0683a" /> : null}
                </g>
              );
            })}
            <IsoCube x={BIG.x} y={BIG.y} w={BIG.w} tone="yellow" icon="steps" active lines={[<SvgT key="a" en="Big task" bn="বড় কাজ" />]} />
            {SMALLS.map((c, i) => (
              <IsoCube key={i} x={c[0]} y={c[1]} w={SMALL_W} tone="green" active lines={[<SvgT key="a" en="Task" bn="কাজ" />]} />
            ))}
          </>
        ) : (
          <>
            {/* One small task is estimated. */}
            <Tile x={TASK.x} y={TASK.y + TASK.w * 0.75} w={TASK.w * 1.55} active={step === 1} />
            <IsoCube x={TASK.x} y={TASK.y} w={TASK.w} tone="green" icon="tick" active={step === 1} lines={[<SvgT key="a" en="Checkout" bn="চেকআউট" />]} />
            <Pill className="dts-hop" x={TASK.x} y={TASK.y + TASK.w * 1.155 + 34} en="one small task" bn="একটা ছোট কাজ" />
          </>
        )}

        {/* The days axis. */}
        <rect x={AX0 - 10} y={AXIS_Y} width={AX1 - AX0 + 20} height="20" rx="5" fill="#f4ece0" stroke="#46413b" strokeWidth="2" />
        {TICKS.map((d) => (
          <g key={d}>
            <path d={`M${dayX(d)} ${AXIS_Y + 20}V${AXIS_Y + 28}`} stroke="#46413b" strokeWidth="1.5" />
            <text x={dayX(d)} y={AXIS_Y + 44} textAnchor="middle" fontSize="12" fontWeight="600" fill="#34302b">
              <SvgT en={`${d}`} bn={`${d}`} />
            </text>
          </g>
        ))}
        <Pill x={758} y={AXIS_Y + 10} en="days" bn="দিন" />

        {/* The error band E ± SD sits behind the bars. */}
        {showBand ? (
          <g className="dts-hop">
            <rect x={dayX(low)} y={AXIS_Y - BAR_H - 12} width={dayX(high) - dayX(low)} height={BAR_H + 12 + 20} rx="6" fill="#cfe3b2" fillOpacity="0.6" stroke="#4f9a58" strokeWidth="2" strokeDasharray="6 4" style={reduced ? undefined : { transition: "all 300ms ease" }} />
          </g>
        ) : null}

        {/* E: a cube above the axis, with a drop line to the axis. */}
        {showE ? (
          <g>
            <path d={`M${ex} ${E_Y + E_W * 1.155 + 10}V${AXIS_Y}`} stroke="#46413b" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
            <Tile x={ex} y={E_Y + E_W * 0.75} w={E_W * 1.55} active={step === 4} />
            <Link id="plan-link-e" from={taskA} to={eA} state="response" />
            {!reduced && step === 4 ? <Traveller path={linkPath(taskA, eA)} colour="#4f9a58" /> : null}
            <IsoCube x={ex} y={E_Y} w={E_W} tone="green" active={step === 4} lines={[<SvgT key="a" en="E" bn="E" />]} />
            <Pill className="dts-hop" x={ex} y={E_Y - E_W * 1.155 - 18} en={`E = ${fmt(e)}`} bn={`E = ${fmt(e)}`} tone="green" />
          </g>
        ) : null}

        {/* The bars: the width of a bar is its weight in the formula. */}
        {showA ? <Bar x={dayX(A)} base={AXIS_Y} hw={UNIT * WEIGHTS[0]} h={BAR_H} tint={TINT.a} active={step === 1} /> : null}
        {showM ? <Bar x={dayX(M)} base={AXIS_Y} hw={UNIT * WEIGHTS[1]} h={BAR_H} tint={TINT.m} active={step === 2} /> : null}
        {showB ? <Bar x={dayX(bNow)} base={AXIS_Y} hw={UNIT * WEIGHTS[2]} h={BAR_H} tint={TINT.b} active={step === 3 || step === 6} /> : null}
        {showA ? <Pill className="dts-hop" x={dayX(A)} y={AXIS_Y - BAR_H - 34} en={`a ${A}`} bn={`a ${A}`} /> : null}
        {showM ? <Pill className="dts-hop" x={dayX(M)} y={AXIS_Y - BAR_H - 34} en={`m ${M}`} bn={`m ${M}`} /> : null}
        {showB ? <Pill x={dayX(bNow)} y={AXIS_Y - BAR_H - 34} en={`b ${bNow}`} bn={`b ${bNow}`} /> : null}

        {/* Names of the three cases, below the axis numbers. */}
        {showA ? <Pill className="dts-hop" x={170} y={AXIS_Y + 78} en="a: best case" bn="a: সেরা কেস" /> : null}
        {showM ? <Pill className="dts-hop" x={400} y={AXIS_Y + 78} en="m: likely case" bn="m: সম্ভাব্য কেস" /> : null}
        {showB ? <Pill className="dts-hop" x={630} y={AXIS_Y + 78} en="b: worst case" bn="b: খারাপ কেস" /> : null}

        {/* The note of the step, at the top. */}
        <Pill className="dts-hop" x={400} y={44} en={note.en} bn={note.bn} tone={step >= 4 ? "green" : "paper"} />
        {step === 4 ? <Pill className="dts-hop" x={470} y={74} en={`sum ${sum} ÷ ${DIVISOR}`} bn={`যোগফল ${sum} ÷ ${DIVISOR}`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="mb-0 flex items-center justify-between gap-3 text-sm">
          <span>
            <T en="Worst case b" bn="খারাপ কেস b" />: <strong>{bNow}</strong> <T en="days" bn="দিন" />
          </span>
          <span>
            E: <strong>{fmt(e)}</strong> · SD: <strong>{fmt(s)}</strong>
          </span>
        </label>
        <input
          type="range"
          min={B_MIN}
          max={B_MAX}
          step={1}
          value={bNow}
          aria-label={sliderLabel}
          onChange={(ev) => {
            const v = bFor(Number(ev.target.value));
            setB(v);
            onLive(v);
          }}
          className="mt-2 w-full"
          style={{ accentColor: "#d0683a" }}
        />
      </div>
    </div>
  );
}
