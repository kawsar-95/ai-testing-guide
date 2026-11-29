"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { HUMAN_RATINGS, K_MAX, K_MIN, K_DEFAULT, SAMPLE_RUN, TARGET, TASKS, clampK, passAllK, passAtK, pct, trialsAt } from "@/lib/visuals/ai-model-evaluation";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const TASK = { x: 100, y: 100, w: 46 };
const GRADER = { x: 260, y: 100, w: 46 };
const ROW = { x0: 62, gap: 60, y: 320, w: 26 };
const BAR_BASE = 380;
const BAR_FULL = 230;
const BARS = [
  { x: 620, id: "atk" },
  { x: 720, id: "allk" },
] as const;
const BAR_W = 44;
const PASS_FILL = "#4f9a58";
const MISS_FILL = "#d0683a";

/** One small trial cube: green for a pass, rust for a fail, a faint empty slot before it runs. */
function TrialCube({ x, y, w, result, reduced }: { x: number; y: number; w: number; result: boolean | null; reduced: boolean }) {
  const h = w * 1.155;
  const hex = `${x},${y - h} ${x + w},${y - h / 2} ${x + w},${y + h / 2} ${x},${y + h} ${x - w},${y + h / 2} ${x - w},${y - h / 2}`;
  const top = `${x},${y - h} ${x + w},${y - h / 2} ${x},${y} ${x - w},${y - h / 2}`;
  const filled = result !== null;
  const fill = !filled ? "none" : result ? "#bfe0b8" : "#f2bba2";
  return (
    <g opacity={filled ? 1 : 0.55} style={reduced ? undefined : { transition: "opacity 300ms ease" }}>
      {filled ? <polygon points={hex} transform="translate(2 3)" fill="#1d1b18" opacity="0.18" /> : null}
      <polygon points={hex} fill={fill} stroke="#46413b" strokeWidth={filled ? 2.2 : 1.5} strokeDasharray={filled ? undefined : "4 4"} strokeLinejoin="round" />
      {filled ? <polygon points={top} fill="#ffffff" opacity="0.42" /> : null}
      {filled ? (
        <text x={x} y={y + 9} textAnchor="middle" fontSize="22" fontWeight="800" fill={result ? "#2f6b38" : "#a8503a"}>
          {result ? "✓" : "✗"}
        </text>
      ) : null}
    </g>
  );
}

/** One isometric bar standing on the chart floor. `value` is 0 to 1. */
function Bar({ x, value, fill, reduced, dim }: { x: number; value: number; fill: string; reduced: boolean; dim: boolean }) {
  const hgt = Math.round(value * BAR_FULL * 100) / 100;
  const top = BAR_BASE - hgt;
  const d = 10;
  const t = reduced ? undefined : { transition: "all 300ms ease" };
  return (
    <g opacity={dim ? 0.5 : 1}>
      <rect x={x - BAR_W / 2} y={top} width={BAR_W} height={hgt} fill={fill} stroke="#46413b" strokeWidth="2" style={t} />
      <polygon points={`${x + BAR_W / 2},${top} ${x + BAR_W / 2 + d},${top - d / 2} ${x + BAR_W / 2 + d},${BAR_BASE - d / 2} ${x + BAR_W / 2},${BAR_BASE}`} fill="#1d1b18" opacity="0.28" style={t} />
      <polygon points={`${x - BAR_W / 2},${top} ${x - BAR_W / 2 + d},${top - d / 2} ${x + BAR_W / 2 + d},${top - d / 2} ${x + BAR_W / 2},${top}`} fill="#ffffff" opacity="0.4" style={t} />
    </g>
  );
}

/** A task, a grader, trials of one task and two bars that read the same trials in two ways. */
export function AiModelEvaluationStage({ step, reduced, onLive }: StageProps) {
  const [k, setK] = useState<number>(K_DEFAULT);
  const n = trialsAt(step, k);
  const shown = n > 0;
  const atK = passAtK(n);
  const allK = passAllK(n);
  const atOk = atK >= TARGET;
  const allOk = allK >= TARGET;
  const run = SAMPLE_RUN.slice(0, n);
  const passes = run.filter(Boolean).length;
  const judge = step >= 6;
  const graderOn = step >= 2;

  const label = useBn(`Evaluation: ${n} trials, pass@k ${pct(atK)}, pass^k ${pct(allK)}`, `মূল্যায়ন: ${n}টি ট্রায়াল, pass@k ${pct(atK)}, pass^k ${pct(allK)}`);
  const group = useBn("Number of trials", "ট্রায়ালের সংখ্যা");
  const sliderLabel = useBn("Number of trials k", "ট্রায়ালের সংখ্যা k");
  const g1 = [TASK.x + TASK.w + 8, TASK.y] as const;
  const g2 = [GRADER.x - GRADER.w - 8, GRADER.y] as const;
  const s1 = [GRADER.x + GRADER.w + 8, GRADER.y] as const;
  const s2 = [BARS[0].x - 60, GRADER.y] as const;
  const path = linkPath(g1, g2, 0);
  const path2 = linkPath(s1, s2, 0);
  const lineY = BAR_BASE - TARGET * BAR_FULL;

  const taskNote = step === 0 ? { en: "resolved: 95%", bn: "সমাধান: 95%" } : { en: `${TASKS} tasks`, bn: `${TASKS}টা টাস্ক` };
  const graderNote = judge ? { en: "unchecked", bn: "যাচাই হয়নি" } : graderOn ? { en: "code checks", bn: "কোড দেখে" } : { en: "not chosen", bn: "বাছা হয়নি" };
  const statusEn = `${passes} of ${n} passed`;
  const statusBn = `${n}-এর ${passes}টা পাস`;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={TASK.x} y={TASK.y + 38} w={74} active={step <= 1} />
        <Tile x={GRADER.x} y={GRADER.y + 38} w={74} active={graderOn} />
        <Tile x={BARS[0].x} y={BAR_BASE + 6} w={50} active={shown} />
        <Tile x={BARS[1].x} y={BAR_BASE + 6} w={50} active={shown} />

        <Link id="eval-link-grade" from={g1} to={g2} state={shown ? "request" : "idle"} bend={0} />
        <Link id="eval-link-score" from={s1} to={s2} state={shown ? "response" : "idle"} bend={0} />
        {!reduced && shown ? <Traveller path={path} colour="#d0683a" /> : null}
        {!reduced && shown ? <Traveller path={path2} colour="#4f9a58" /> : null}
        <Pill x={(s1[0] + s2[0]) / 2} y={GRADER.y - 24} en="scores" bn="স্কোর" />

        <IsoCube x={TASK.x} y={TASK.y} w={TASK.w} tone="blue" icon="steps" active={step <= 1} lines={[<SvgT key="a" en="Task" bn="টাস্ক" />]} />
        <Pill x={TASK.x} y={TASK.y + 78} en={taskNote.en} bn={taskNote.bn} tone={step <= 1 ? "green" : "paper"} />
        <IsoCube x={GRADER.x} y={GRADER.y} w={GRADER.w} tone={judge ? "yellow" : "green"} icon={judge ? "user" : "tick"} dim={!graderOn} active={graderOn} lines={[<SvgT key="a" en={judge ? "LLM judge" : "Grader"} bn={judge ? "LLM বিচারক" : "গ্রেডার"} />]} />
        <Pill x={GRADER.x} y={GRADER.y + 78} en={graderNote.en} bn={graderNote.bn} tone={graderOn && !judge ? "green" : "paper"} />
        {judge ? <Pill x={GRADER.x} y={GRADER.y + 112} en={`${HUMAN_RATINGS} human ratings`} bn={`মানুষের ${HUMAN_RATINGS} রেটিং`} /> : null}

        {/* The trial row: one cube for each run of the same task. */}
        <text x={ROW.x0 - 26} y={ROW.y - 62} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="trials of one task →" bn="একটা টাস্কের ট্রায়াল →" />
        </text>
        {Array.from({ length: K_MAX }, (_, i) => {
          const cx = ROW.x0 + i * ROW.gap;
          return (
            <g key={i}>
              <TrialCube x={cx} y={ROW.y} w={ROW.w} result={i < n ? SAMPLE_RUN[i] ?? null : null} reduced={reduced} />
              <text x={cx} y={ROW.y + 50} textAnchor="middle" fontSize="11" fill="#34302b">
                {i + 1}
              </text>
            </g>
          );
        })}
        {shown ? <Pill x={ROW.x0 + 3.5 * ROW.gap} y={ROW.y + 86} en={statusEn} bn={statusBn} tone={passes === n ? "green" : "paper"} /> : null}
        {step >= 4 ? (
          <text x={ROW.x0 + 3.5 * ROW.gap} y={ROW.y + 126} textAnchor="middle" fontSize="11" fill="#34302b">
            <SvgT en="example run · numbers are examples" bn="নমুনা রান · সংখ্যা নমুনা" />
          </text>
        ) : null}

        {/* The chart: pass@k and pass^k with the 95% target line. */}
        <line x1={BARS[0].x - 50} y1={BAR_BASE} x2={BARS[1].x + 50} y2={BAR_BASE} stroke="#46413b" strokeWidth="1.5" />
        <line x1={BARS[0].x - 46} y1={lineY} x2={BARS[1].x + 52} y2={lineY} stroke="#d0683a" strokeWidth="2" strokeDasharray="6 5" />
        <Pill x={BARS[0].x - 114} y={lineY + 26} en="target 95%" bn="লক্ষ্য 95%" />
        {shown ? (
          <>
            <Bar x={BARS[0].x} value={atK} fill={atOk ? PASS_FILL : MISS_FILL} reduced={reduced} dim={judge} />
            <Bar x={BARS[1].x} value={allK} fill={allOk ? PASS_FILL : MISS_FILL} reduced={reduced} dim={judge} />
            <text x={BARS[0].x} y={BAR_BASE - atK * BAR_FULL - 16} textAnchor="middle" fontSize="15" fontWeight="800" fill="#1d1b18">
              {pct(atK)}
            </text>
            <text x={BARS[1].x} y={BAR_BASE - allK * BAR_FULL - 16} textAnchor="middle" fontSize="15" fontWeight="800" fill="#1d1b18">
              {pct(allK)}
            </text>
          </>
        ) : null}
        <Pill x={BARS[0].x} y={BAR_BASE + 50} en="pass@k" bn="pass@k" />
        <Pill x={BARS[1].x} y={BAR_BASE + 50} en="pass^k" bn="pass^k" />
        {shown && step >= 5 ? (
          <>
            <Pill x={BARS[0].x} y={BAR_BASE + 86} en={atOk ? "passes" : "misses"} bn={atOk ? "পার" : "ছোঁয়নি"} tone={atOk ? "green" : "paper"} />
            <Pill x={BARS[1].x} y={BAR_BASE + 86} en={allOk ? "passes" : "misses"} bn={allOk ? "পার" : "ছোঁয়নি"} tone={allOk ? "green" : "paper"} />
          </>
        ) : null}
        {judge ? (
          <text x={BARS[0].x + 50} y={40} textAnchor="middle" fontSize="11" fill="#a8503a" fontWeight="700">
            <SvgT en="bars trust the judge" bn="বার বিচারকের ওপর নির্ভর" />
          </text>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex flex-col gap-1">
          <span>
            <T en="Trials k" bn="ট্রায়াল k" />: <strong>{k}</strong>
          </span>
          <input
            type="range"
            min={K_MIN}
            max={K_MAX}
            step={1}
            value={k}
            disabled={step < 4}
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
