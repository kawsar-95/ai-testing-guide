"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_P, MAX_P, MIN_P, RUNS, STEP_P, TASKS, TOTAL_TRIALS, TRAPS, bars, barsVisible, clampP, reachedBoxes } from "@/lib/visuals/evals";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 330 };
const HARNESS = { x: 210, y: 120 };
const AGENT = { x: 400, y: 120 };
const GRADER = { x: 590, y: 120 };
const CUBE_W = 44;
const CUBE_H = Math.round(CUBE_W * 1.155 * 100) / 100;

/** The grid of task dots: 10 columns, 3 rows. The last row holds the 10 traps. */
const DOT_X0 = 229;
const DOT_Y0 = 308;
const DOT_GAP = 14;
const TILE = { x: 292, y: 322, w: 105 };

/** Result bars: floor, height of 100 % and the three bars. */
const FLOOR = 452;
const MAX_H = 150;
const BAR_W = 46;
const BAR_DX = 14;
const BAR_DY = 8;
const BAR_SPOTS = [
  { x: 520, en: "pass@1", bn: "pass@1 হার", front: "#bcd3ee", side: "#8fb0d8" },
  { x: 610, en: "pass@5", bn: "pass@5 হার", front: "#f6d98a", side: "#d9b25a" },
  { x: 700, en: "pass^5", bn: "pass^5 হার", front: "#e8a07c", side: "#c4724a" },
] as const;

function mid(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

function Bar({ x, h, front, side, label, reduced }: { x: number; h: number; front: string; side: string; label: string; reduced: boolean }) {
  const top = FLOOR - h;
  const style = reduced ? undefined : { transition: "all 300ms ease" };
  return (
    <g>
      <rect x={x - BAR_W / 2} y={top} width={BAR_W} height={h} fill={front} stroke="#46413b" strokeWidth="2" strokeLinejoin="round" style={style} />
      <polygon points={`${x - BAR_W / 2},${top} ${x - BAR_W / 2 + BAR_DX},${top - BAR_DY} ${x + BAR_W / 2 + BAR_DX},${top - BAR_DY} ${x + BAR_W / 2},${top}`} fill="#fffaf2" fillOpacity="0.7" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" style={style} />
      <polygon points={`${x + BAR_W / 2},${top} ${x + BAR_W / 2 + BAR_DX},${top - BAR_DY} ${x + BAR_W / 2 + BAR_DX},${FLOOR - BAR_DY} ${x + BAR_W / 2},${FLOOR}`} fill={side} stroke="#46413b" strokeWidth="2" strokeLinejoin="round" style={style} />
      <text x={x + BAR_DX / 2} y={top - BAR_DY - 8} textAnchor="middle" fontSize="15" fontWeight="800" fill="#1d1b18">
        <SvgT en={label} bn={label} />
      </text>
    </g>
  );
}

/** One eval run: a tester, a harness, an agent and a grader; then the bars of pass@1 and pass^5. */
export function EvalsStage({ step, reduced, onLive }: StageProps) {
  const [p, setP] = useState(DEFAULT_P);
  const reached = reachedBoxes(step);
  const showBars = barsVisible(step);
  const b = bars(p);
  const values = [b.atOne, b.atFive, b.allFive];
  const label = useBn("An eval run: tester, harness, agent and grader, then pass@1 and pass^5 bars", "একটা eval রান: টেস্টার, harness, agent ও grader, তারপর pass@1 ও pass^5 বার");
  const group = useBn("Pass rate per try", "প্রতি চেষ্টায় পাসের হার");
  const sliderLabel = useBn("Pass rate per try, in percent", "প্রতি চেষ্টায় পাসের হার, শতাংশে");

  const laptopOut: readonly [number, number] = [150, 290];
  const harnessIn: readonly [number, number] = [205, 178];
  const l1: readonly [readonly [number, number], readonly [number, number]] = [laptopOut, harnessIn];
  const l2: readonly [readonly [number, number], readonly [number, number]] = [[HARNESS.x + CUBE_W + 4, HARNESS.y], [AGENT.x - CUBE_W - 6, AGENT.y]];
  const l3: readonly [readonly [number, number], readonly [number, number]] = [[AGENT.x + CUBE_W + 4, AGENT.y], [GRADER.x - CUBE_W - 6, GRADER.y]];
  const links = [
    { id: "evals-link-1", pts: l1, on: reached >= 1, now: step === 1 || step === 4, en: "run eval", bn: "eval চালান" },
    { id: "evals-link-2", pts: l2, on: reached >= 2, now: step === 2 || step === 4, en: "1 task", bn: "1 টাস্ক" },
    { id: "evals-link-3", pts: l3, on: reached >= 3, now: step === 3 || step === 4, en: "trace", bn: "ট্রেস" },
  ] as const;

  const graderNote = step >= 6 ? { en: "judge can drift", bn: "judge সরতে পারে" } : step >= 3 ? { en: "code check + judge", bn: "code check + judge" } : null;
  const harnessNote = step >= 1 ? { en: "fresh checkout", bn: "নতুন checkout" } : null;
  const agentNote = step >= 2 ? { en: "trace recorded", bn: "trace রেকর্ড হয়" } : null;
  const dotLabel =
    step >= 7
      ? { en: "regression suite · CI", bn: "রিগ্রেশন suite · CI" }
      : step >= 4
        ? { en: `${TASKS} × ${RUNS} = ${TOTAL_TRIALS} trials`, bn: `${TASKS} × ${RUNS} = ${TOTAL_TRIALS} ট্রায়াল` }
        : { en: `${TASKS} tasks · ${TRAPS} traps`, bn: `${TASKS} টাস্ক · ${TRAPS} ফাঁদ` };

  const dots = Array.from({ length: TASKS }, (_, i) => ({ i, x: DOT_X0 + (i % 10) * DOT_GAP, y: DOT_Y0 + Math.floor(i / 10) * DOT_GAP, trap: i >= TASKS - TRAPS }));

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={TILE.x} y={TILE.y} w={TILE.w} active={step === 0 || step === 4 || step === 7} />
        {[HARNESS, AGENT, GRADER].map((c, k) => (
          <Tile key={k} x={c.x} y={c.y + 50} w={72} active={reached === k + 1 && step <= 3} />
        ))}

        {links.map((l) => {
          const state = !l.on ? "idle" : step >= 5 ? "response" : "request";
          const path = linkPath(l.pts[0], l.pts[1], 0);
          const m = mid(l.pts[0], l.pts[1]);
          return (
            <g key={l.id}>
              <Link id={l.id} from={l.pts[0]} to={l.pts[1]} state={state} bend={0} />
              {!reduced && l.on && l.now ? <Traveller path={path} colour="#d0683a" /> : null}
              {l.on && step <= 4 && l.now ? <Pill className="dts-hop" x={m[0]} y={m[1] - 24} en={l.en} bn={l.bn} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · tester" bn="আপনি · টেস্টার" tone="green" />

        <IsoCube x={HARNESS.x} y={HARNESS.y} w={CUBE_W} tone="blue" icon="server" active={reached === 1 && step <= 3} dim={reached < 1} lines={[<SvgT key="h" en="Harness" bn="harness" />]} />
        <IsoCube x={AGENT.x} y={AGENT.y} w={CUBE_W} tone="yellow" icon="user" active={reached === 2 && step <= 3} dim={reached < 2} lines={[<SvgT key="a" en="Agent" bn="agent" />]} />
        <IsoCube x={GRADER.x} y={GRADER.y} w={CUBE_W} tone="violet" icon="tick" active={reached === 3 && step <= 3} dim={reached < 3} lines={[<SvgT key="g" en="Grader" bn="grader" />]} />
        {harnessNote ? <Pill className="dts-hop" x={HARNESS.x} y={HARNESS.y - CUBE_H - 18} en={harnessNote.en} bn={harnessNote.bn} /> : null}
        {agentNote ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - CUBE_H - 18} en={agentNote.en} bn={agentNote.bn} /> : null}
        {graderNote ? <Pill className="dts-hop" x={GRADER.x} y={GRADER.y - CUBE_H - 18} en={graderNote.en} bn={graderNote.bn} /> : null}

        {step === 6 ? (
          <g>
            <Link id="evals-link-human" from={[GRADER.x, 204]} to={[GRADER.x, GRADER.y + CUBE_H + 4]} state="response" bend={0} />
            <Pill className="dts-hop" x={GRADER.x} y={218} en="person grades a sample" bn="মানুষ নমুনা দেখে" tone="green" />
          </g>
        ) : null}

        {dots.map((d) => {
          const first = step === 2 && d.i === 0;
          const green = step >= 7;
          return (
            <g key={d.i}>
              {d.trap ? <circle cx={d.x} cy={d.y} r="6.5" fill="none" stroke="#d0683a" strokeWidth="1.8" /> : null}
              <circle cx={d.x} cy={d.y} r={first ? 5.5 : 4} fill={green ? "#4f9a58" : first ? "#f0c460" : "#fffaf2"} stroke={first ? "#1d1b18" : "#46413b"} strokeWidth={first ? 2.2 : 1.4} />
            </g>
          );
        })}
        {step >= 7 ? <Glyph name="tick" x={TILE.x} y={TILE.y - 46} size={22} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" key={dotLabel.en} x={TILE.x} y={398} en={dotLabel.en} bn={dotLabel.bn} tone={step >= 7 ? "green" : "paper"} />

        <line x1={BAR_SPOTS[0].x - 50} y1={FLOOR} x2={BAR_SPOTS[2].x + 60} y2={FLOOR} stroke="#46413b" strokeWidth="2" strokeLinecap="round" />
        {BAR_SPOTS.map((s, k) => (
          <g key={s.en}>
            <rect x={s.x - BAR_W / 2} y={FLOOR - MAX_H} width={BAR_W} height={MAX_H} fill="none" stroke="#c6bbac" strokeWidth="1.5" strokeDasharray="5 6" rx="2" opacity={showBars ? 0.6 : 0.9} />
            {showBars ? <Bar x={s.x} h={Math.round((MAX_H * (values[k] ?? 0)) / 100)} front={s.front} side={s.side} label={`${values[k]} %`} reduced={reduced} /> : null}
            <Pill x={s.x + BAR_DX / 2} y={474} en={s.en} bn={s.bn} tone={k === 2 && showBars ? "green" : "paper"} />
          </g>
        ))}
        {showBars ? <Pill className="dts-hop" x={610} y={256} en={`per try ${p} %`} bn={`চেষ্টায় ${p} %`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="mb-0 flex items-center justify-between gap-3 text-sm">
          <span>
            <T en="Pass rate per try" bn="প্রতি চেষ্টায় পাসের হার" />: <strong>{p} %</strong>
          </span>
        </label>
        <input
          type="range"
          min={MIN_P}
          max={MAX_P}
          step={STEP_P}
          value={p}
          aria-label={sliderLabel}
          onChange={(e) => {
            const v = clampP(Number(e.target.value));
            setP(v);
            onLive(v);
          }}
          className="mt-2 w-full"
          style={{ accentColor: "#d0683a" }}
        />
      </div>
    </div>
  );
}
