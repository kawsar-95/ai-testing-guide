"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_N,
  DEPTH,
  LIMIT,
  MAX_N,
  MIN_N,
  READ_TOKENS,
  SCALE_TOKENS,
  STEP,
  clampN,
  depthAt,
  failed,
  mainTokens,
  readTokens,
  runningAt,
  shownCubes,
} from "@/lib/visuals/extend-subagents";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const MAIN = { x: 400, y: 100, w: 58 };
const SUBS = [
  { x: 160, y: 320, file: "login.js" },
  { x: 400, y: 320, file: "token.js" },
  { x: 640, y: 320, file: "session.js" },
] as const;
const SUB_W = 52;

const STRIP = { x0: 73, y: 452, pitch: 30, cell: 24 };
const BAR = { x: 550, w: 200, h: 12 };

const r2 = (v: number) => Math.round(v * 100) / 100;

function anchor(c: readonly [number, number], r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(c[0] + (dx / len) * r), r2(c[1] + (dy / len) * r)];
}

/** The middle of the curve that Link draws, for a label. */
function curveMid(a: readonly [number, number], b: readonly [number, number], bend = 0.18): readonly [number, number] {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [r2(a[0] * 0.25 + cx * 0.5 + b[0] * 0.25), r2(a[1] * 0.25 + cy * 0.5 + b[1] * 0.25)];
}

function barWidth(tokens: number): number {
  return r2(Math.max(3, Math.min(1, tokens / SCALE_TOKENS) * BAR.w));
}

/** What the main cube says at each step. */
function mainNote(step: number): { en: string; bn: string } {
  if (step === STEP.task) return { en: "task: 3 files", bn: "কাজ: 3 ফাইল" };
  if (step <= STEP.own) return { en: "spawns with Agent", bn: "Agent দিয়ে চালু" };
  if (step === STEP.reports) return { en: "short reports in", bn: "ছোট রিপোর্ট এল" };
  if (step === STEP.combine) return { en: "one combined report", bn: "একটা মিলিত রিপোর্ট" };
  if (step === STEP.depth) return { en: "spawn depth 3", bn: "চালুর গভীরতা 3" };
  return { en: "limit 20 at once", bn: "একসাথে সীমা 20" };
}

const LADDER = [
  { x: 60, y: 62 },
  { x: 120, y: 97 },
  { x: 180, y: 132 },
] as const;

/** The main conversation, subagents with their own contexts, and a slider for how many run. */
export function ExtendSubagentsStage({ step, reduced, onLive }: StageProps) {
  const [n, setN] = useState(DEFAULT_N);
  const count = clampN(n);
  const shown = shownCubes(count);
  const run = runningAt(step, count);
  const failedNow = step >= STEP.limit ? failed(count) : 0;
  const reads = readTokens(step, count);
  const mainNow = mainTokens(step, count);
  const depth = depthAt(step);
  const spawned = step >= STEP.spawn;
  const reporting = step === STEP.reports;
  const returned = step === STEP.reports || step === STEP.combine;
  const taskDown = step === STEP.spawn || step === STEP.own;
  const note = mainNote(step);

  const label = useBn("Main conversation, subagents with their own contexts, and the limit of 20", "main conversation, নিজের কনটেক্সটওয়ালা subagent এবং 20-এর সীমা");
  const group = useBn("Number of parallel subagents", "সমান্তরাল subagent-এর সংখ্যা");
  const sliderLabel = useBn("Parallel subagents", "সমান্তরাল subagent");

  const mainC: readonly [number, number] = [MAIN.x, MAIN.y];
  const cells = Array.from({ length: MAX_N }, (_, i) => i);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        <Tile x={MAIN.x} y={MAIN.y + MAIN.w * 0.75} w={MAIN.w * 1.55} active={step === STEP.task || step === STEP.combine} />
        {SUBS.map((s, i) => (
          <Tile key={s.file} x={s.x} y={s.y + SUB_W * 0.75} w={SUB_W * 1.55} active={spawned && i < shown && !returned && step <= STEP.own} />
        ))}

        {SUBS.map((s, i) => {
          if (!spawned || i >= shown || step > STEP.combine) return null;
          const sc: readonly [number, number] = [s.x, s.y];
          const a = anchor(mainC, MAIN.w + 8, sc);
          const b = anchor(sc, SUB_W + 10, mainC);
          const forwardPath = linkPath(a, b);
          const backPath = linkPath(b, a);
          const mid = returned ? curveMid(b, a) : curveMid(a, b);
          const pill = returned ? { en: "report 500", bn: "রিপোর্ট 500" } : { en: "task", bn: "কাজ" };
          return (
            <g key={`link-${s.file}`}>
              {returned ? <Link id={`sub-back-${i}`} from={b} to={a} state="response" /> : <Link id={`sub-down-${i}`} from={a} to={b} state={taskDown ? "request" : "idle"} />}
              {!reduced && (taskDown || reporting) ? <Traveller path={returned ? backPath : forwardPath} colour={returned ? "#4f9a58" : "#d0683a"} /> : null}
              {step <= STEP.reports ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={pill.en} bn={pill.bn} tone={returned ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        <IsoCube
          x={MAIN.x}
          y={MAIN.y}
          w={MAIN.w}
          tone="yellow"
          icon="user"
          active={step === STEP.task || step === STEP.combine}
          lines={[<SvgT key="a" en="Main" bn="মূল" />, <SvgT key="b" en="conversation" bn="কথোপকথন" />]}
        />
        <Pill className="dts-hop" x={MAIN.x} y={MAIN.y - MAIN.w * 1.155 - 18} en={note.en} bn={note.bn} tone={step === STEP.combine ? "green" : "paper"} />

        {SUBS.map((s, i) => {
          const live = spawned && i < shown;
          return (
            <g key={s.file}>
              <IsoCube
                x={s.x}
                y={s.y}
                w={SUB_W}
                tone="blue"
                icon="server"
                active={live && step <= STEP.own}
                dim={!live}
                lines={[<SvgT key="a" en="qa-agent" bn="qa-agent" />, <SvgT key="b" en={s.file} bn={s.file} />]}
              />
              {live && step >= STEP.own ? (
                <Pill className="dts-hop" x={s.x} y={s.y + SUB_W * 1.155 + 22} en={`own: reads ${READ_TOKENS}`} bn={`নিজের পড়া ${READ_TOKENS}`} />
              ) : null}
            </g>
          );
        })}

        {/* The two bars: the main context stays tiny, the subagents' reads stay in their own cubes. */}
        <Pill className="dts-hop" x={BAR.x + BAR.w / 2} y={34} en={`main context ${mainNow}`} bn={`মূল কনটেক্সট ${mainNow}`} tone="green" />
        <rect x={BAR.x} y={48} width={BAR.w} height={BAR.h} rx={6} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
        <rect x={BAR.x} y={48} width={barWidth(mainNow)} height={BAR.h} rx={4} fill="#4f9a58" stroke="#1d1b18" strokeWidth={1.5} />
        <Pill className="dts-hop" x={BAR.x + BAR.w / 2} y={86} en={`their reads ${reads}`} bn={`ওদের পড়া ${reads}`} />
        <rect x={BAR.x} y={100} width={BAR.w} height={BAR.h} rx={6} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
        {reads > 0 ? <rect x={BAR.x} y={100} width={barWidth(reads)} height={BAR.h} rx={4} fill="#d0683a" stroke="#1d1b18" strokeWidth={1.5} /> : null}

        {/* Nesting: three layers below the main conversation. */}
        {depth > 0 ? (
          <g>
            {LADDER.map((p, i) => (
              <g key={p.x}>
                <Tile x={p.x} y={p.y + 17} w={32} active={i === 0} />
                {i > 0 ? (
                  <Link
                    id={`ladder-${i}`}
                    from={anchor([LADDER[i - 1].x, LADDER[i - 1].y], 26, [p.x, p.y])}
                    to={anchor([p.x, p.y], 26, [LADDER[i - 1].x, LADDER[i - 1].y])}
                    state="request"
                    bend={0}
                  />
                ) : null}
                <IsoCube x={p.x} y={p.y} w={20} tone={i === 0 ? "blue" : i === 1 ? "violet" : "green"} lines={[<SvgT key="n" en={`${i + 1}`} bn={`${i + 1}`} />]} active={i === depth - 1} />
              </g>
            ))}
            <Pill className="dts-hop" x={120} y={184} en={`${DEPTH} layers below main`} bn={`main-এর নিচে ${DEPTH} স্তর`} />
          </g>
        ) : null}

        {/* The fleet: 22 slots, the first 20 can run. */}
        <Pill className="dts-hop" x={130} y={430} en={`running ${run} / ${LIMIT}`} bn={`চলছে ${run} / ${LIMIT}`} tone={run > 0 ? "green" : "paper"} />
        <Pill className="dts-hop" x={670} y={430} en={`limit ${LIMIT}`} bn={`সীমা ${LIMIT}`} />
        {cells.map((i) => {
          const x = STRIP.x0 + i * STRIP.pitch;
          const on = spawned && i < Math.min(count, LIMIT);
          const bad = step >= STEP.limit && i >= LIMIT && i < count;
          return (
            <g key={i}>
              <rect x={x} y={STRIP.y} width={STRIP.cell} height={STRIP.cell} rx={5} fill={bad ? "#f3c2ab" : on ? "#cfe3b2" : "#fffaf2"} stroke={bad ? "#d0683a" : on ? "#4f9a58" : "#c6bbac"} strokeWidth={bad || on ? 2 : 1.5} strokeDasharray={on || bad ? undefined : "4 4"} />
              {bad ? <path d={`M${x + 7} ${STRIP.y + 7}L${x + 17} ${STRIP.y + 17}M${x + 17} ${STRIP.y + 7}L${x + 7} ${STRIP.y + 17}`} stroke="#d0683a" strokeWidth={2.5} strokeLinecap="round" /> : null}
            </g>
          );
        })}
        <path d={`M${STRIP.x0 + LIMIT * STRIP.pitch - 3} ${STRIP.y - 8}V${STRIP.y + STRIP.cell + 8}`} stroke="#1d1b18" strokeWidth={2} strokeDasharray="3 3" />
        {step >= STEP.limit ? (
          failedNow > 0 ? (
            <Pill className="dts-hop" x={400} y={430} en="Concurrent subagent limit reached" bn="সীমা: Concurrent subagent limit reached" />
          ) : (
            <Pill className="dts-hop" x={400} y={430} en="all fit in 20" bn="সব 20-এর মধ্যে" tone="green" />
          )
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <T en={`Parallel subagents: ${count}`} bn={`সমান্তরাল subagent: ${count}`} />
          <input
            type="range"
            min={MIN_N}
            max={MAX_N}
            step={1}
            value={count}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampN(Number(e.target.value));
              setN(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
