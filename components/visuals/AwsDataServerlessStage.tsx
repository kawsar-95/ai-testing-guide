"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_BURST,
  INIT_LIMIT_S,
  MAX_BURST,
  MIN_BURST,
  SLOW_RUN_S,
  TIMEOUT_S,
  clampBurst,
  envsAt,
  eventsAt,
  newColdStarts,
  runSeconds,
  slotStates,
  timedOut,
  writeState,
  type SlotState,
} from "@/lib/visuals/aws-data-serverless";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const r2 = (v: number) => Math.round(v * 100) / 100;

const EVENTS = { x: 110, y: 250, w: 52 };
const LAMBDA = { x: 400, y: 170, w: 60 };
const TABLE = { x: 690, y: 250, w: 52 };
const ROW = { y: 360, x0: 218, gap: 52 };
const BAR = { x: 250, y: 436, w: 300, h: 14 };
const PX_PER_S = BAR.w / SLOW_RUN_S;

type Pt = readonly [number, number];
function anchor(c: { x: number; y: number; w: number }, toward: Pt, extra: number): Pt {
  const dx = toward[0] - c.x;
  const dy = toward[1] - c.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = c.w + extra;
  return [r2(c.x + (dx / len) * r), r2(c.y + (dy / len) * r)];
}
function midOf(a: Pt, b: Pt): Pt {
  return [r2((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09), r2((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
}

const SLOT_LOOK: Record<SlotState, { fill: string; stroke: string; dash?: string }> = {
  empty: { fill: "none", stroke: "#b2a899", dash: "3 3" },
  init: { fill: "#f0c460", stroke: "#d0683a" },
  busy: { fill: "#9dbde4", stroke: "#46413b" },
  warm: { fill: "#a9d08a", stroke: "#46413b" },
  reset: { fill: "none", stroke: "#d0683a", dash: "3 3" },
};

/** One small execution environment: a little cube on a tile. */
function EnvBox({ x, y, state }: { x: number; y: number; state: SlotState }) {
  const w = 17;
  const h = r2(w * 1.155);
  const look = SLOT_LOOK[state];
  const hex = `${x},${y - h} ${x + w},${y - h / 2} ${x + w},${y + h / 2} ${x},${y + h} ${x - w},${y + h / 2} ${x - w},${y - h / 2}`;
  const top = `${x},${y - h} ${x + w},${y - h / 2} ${x},${y} ${x - w},${y - h / 2}`;
  return (
    <g>
      <Tile x={x} y={y + h + 2} w={26} active={state === "busy" || state === "init"} />
      <polygon points={hex} fill={look.fill} stroke={look.stroke} strokeWidth={2} strokeDasharray={look.dash} strokeLinejoin="round" />
      {state === "empty" || state === "reset" ? null : <polygon points={top} fill="#ffffff" opacity="0.42" />}
      {state === "reset" ? <path d={`M${x - 8} ${y - 8}L${x + 8} ${y + 8}M${x + 8} ${y - 8}L${x - 8} ${y + 8}`} stroke="#d0683a" strokeWidth={2.5} strokeLinecap="round" /> : null}
    </g>
  );
}

/** A function, its execution environments, and a slider for the size of a burst of events. */
export function AwsDataServerlessStage({ step, reduced, onLive }: StageProps) {
  const [burst, setBurst] = useState(DEFAULT_BURST);
  const n = clampBurst(burst);
  const events = eventsAt(step, n);
  const slots = slotStates(step, n);
  const envs = envsAt(step, n);
  const cold = newColdStarts(step, n);
  const run = runSeconds(step);
  const write = writeState(step);

  const label = useBn("A Lambda function with its environments, a burst of events and a DynamoDB table", "একটা Lambda ফাংশন, তার এনভায়রনমেন্ট, একসঙ্গে আসা ইভেন্ট আর একটা DynamoDB টেবিল");
  const group = useBn("Burst size", "বার্স্টের আকার");
  const sliderLabel = useBn("Events at the same time", "একই সময়ে ইভেন্ট");

  const aE = anchor(EVENTS, [LAMBDA.x, LAMBDA.y], 10);
  const bE = anchor(LAMBDA, [EVENTS.x, EVENTS.y], 10);
  const aT = anchor(LAMBDA, [TABLE.x, TABLE.y], 10);
  const bT = anchor(TABLE, [LAMBDA.x, LAMBDA.y], 10);
  const midE = midOf(aE, bE);
  const midT = midOf(aT, bT);
  const pathE = linkPath(aE, bE);
  const pathT = linkPath(aT, bT);
  const link1Live = step !== 3;
  const link2State = write === "ok" ? "request" : "idle";

  const lambdaNote: { en: string; bn: string } = [
    { en: "handler(event, context)", bn: "হ্যান্ডলার(event, context)" },
    { en: `Init limit ${INIT_LIMIT_S} s`, bn: `Init সীমা ${INIT_LIMIT_S} s` },
    { en: `timeout ${TIMEOUT_S} s`, bn: `টাইমআউট ${TIMEOUT_S} s` },
    { en: "environment kept", bn: "এনভায়রনমেন্ট রাখা" },
    { en: `concurrency = ${events}`, bn: `concurrency = ${events}` },
    { en: "no Init needed", bn: "Init লাগে না" },
    { en: "timed out, reset", bn: "টাইমআউট, reset" },
    { en: "execution role", bn: "এক্সিকিউশন role" },
  ][Math.max(0, Math.min(step, 7))];

  const envNote: { en: string; bn: string } = [
    { en: "no environment yet", bn: "এনভায়রনমেন্ট নেই" },
    { en: "Init · cold start", bn: "Init · কোল্ড স্টার্ট" },
    { en: "Invoke · handler runs", bn: "Invoke · handler চলছে" },
    { en: "warm · kept for reuse", bn: "গরম · রাখা আছে" },
    { en: `${envs} env · ${cold} cold starts`, bn: `${envs} এনভ · ${cold} কোল্ড স্টার্ট` },
    { en: `${cold} new cold starts`, bn: `নতুন কোল্ড স্টার্ট ${cold}` },
    { en: "environment 1 reset", bn: "এনভায়রনমেন্ট 1 reset" },
    { en: "role blocks the write", bn: "role লেখা আটকায়" },
  ][Math.max(0, Math.min(step, 7))];

  const tableNote: { en: string; bn: string } | null =
    write === "denied" ? { en: "write refused", bn: "লেখা প্রত্যাখ্যাত" } : write === "ok" ? { en: events === 1 ? "item written" : `${events} items written`, bn: events === 1 ? "আইটেম লেখা হলো" : `${events}টা আইটেম লেখা হলো` } : null;

  const runWidth = run === null ? 0 : r2(Math.min(run, TIMEOUT_S) * PX_PER_S);
  const limitX = r2(BAR.x + TIMEOUT_S * PX_PER_S);
  const cut = run !== null && timedOut(run);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={EVENTS.x} y={EVENTS.y + EVENTS.w * 0.75} w={EVENTS.w * 1.55} active={link1Live && step !== 1} />
        <Tile x={LAMBDA.x} y={LAMBDA.y + LAMBDA.w * 0.75} w={LAMBDA.w * 1.55} active={step !== 0 && step !== 3} />
        <Tile x={TABLE.x} y={TABLE.y + TABLE.w * 0.75} w={TABLE.w * 1.55} active={write === "ok"} />

        <path d={`M${LAMBDA.x} ${LAMBDA.y + LAMBDA.w * 1.2 + 4}V${ROW.y - 30}`} stroke="#c6bbac" strokeWidth={2} strokeDasharray="5 6" fill="none" />

        <Link id="aws-ds-link-events" from={aE} to={bE} state={link1Live ? "request" : "idle"} />
        {!reduced && link1Live ? <Traveller path={pathE} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={midE[0]} y={midE[1]} en={events === 1 ? "1 event" : `${events} events`} bn={`${events}টা ইভেন্ট`} />

        <Link id="aws-ds-link-table" from={aT} to={bT} state={link2State} />
        {!reduced && write === "ok" ? <Traveller path={pathT} colour="#d0683a" /> : null}
        {write === "ok" ? <Pill className="dts-hop" x={midT[0]} y={midT[1]} en="write" bn="লেখা" /> : null}
        {write === "denied" ? <Pill className="dts-hop" x={midT[0]} y={midT[1]} en="no permission" bn="অনুমতি নেই" /> : null}

        <IsoCube x={EVENTS.x} y={EVENTS.y} w={EVENTS.w} tone="violet" icon="download" active={link1Live && step !== 1} lines={[<SvgT key="a" en="Events" bn="ইভেন্ট" />, <SvgT key="b" en="JSON" bn="JSON" />]} />
        <IsoCube x={LAMBDA.x} y={LAMBDA.y} w={LAMBDA.w} tone="yellow" icon="server" active={step !== 0 && step !== 3} lines={[<SvgT key="a" en="Lambda" bn="Lambda" />, <SvgT key="b" en="function" bn="ফাংশন" />]} />
        <IsoCube x={TABLE.x} y={TABLE.y} w={TABLE.w} tone="green" icon="db" active={write === "ok"} dim={write === "denied"} lines={[<SvgT key="a" en="DynamoDB" bn="DynamoDB" />, <SvgT key="b" en="table" bn="টেবিল" />]} />

        <Pill className="dts-hop" x={LAMBDA.x} y={LAMBDA.y - LAMBDA.w * 1.155 - 24} en={lambdaNote.en} bn={lambdaNote.bn} tone={step === 5 ? "green" : "paper"} />
        {tableNote ? <Pill className="dts-hop" x={TABLE.x} y={TABLE.y + TABLE.w * 1.155 + 26} en={tableNote.en} bn={tableNote.bn} tone={write === "ok" ? "green" : "paper"} /> : null}

        {slots.map((state, i) => (
          <EnvBox key={i} x={ROW.x0 + i * ROW.gap} y={ROW.y} state={state} />
        ))}
        <Pill className="dts-hop" x={LAMBDA.x} y={ROW.y + 54} en={envNote.en} bn={envNote.bn} tone={step === 5 ? "green" : "paper"} />

        {run !== null ? (
          <g>
            <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={7} fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
            <rect x={BAR.x + 2} y={BAR.y + 2} width={Math.max(0, runWidth - 4)} height={BAR.h - 4} rx={5} fill={cut ? "#d0683a" : "#4f9a58"} />
            {cut ? <path d={`M${limitX - 5} ${BAR.y - 3}L${limitX + 5} ${BAR.y + BAR.h + 3}M${limitX + 5} ${BAR.y - 3}L${limitX - 5} ${BAR.y + BAR.h + 3}`} stroke="#1d1b18" strokeWidth={2.5} strokeLinecap="round" /> : null}
            <path d={`M${limitX} ${BAR.y - 6}V${BAR.y + BAR.h + 6}`} stroke="#1d1b18" strokeWidth={2} />
            <Pill className="dts-hop" x={300} y={478} en={`run ${run} s`} bn={`চলা ${run} s`} tone={cut ? "paper" : "green"} />
            <Pill className="dts-hop" x={limitX} y={478} en={`timeout ${TIMEOUT_S} s`} bn={`টাইমআউট ${TIMEOUT_S} s`} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span>
            <T en="Events at once" bn="একসঙ্গে ইভেন্ট" /> · {n}
          </span>
          <input
            type="range"
            min={MIN_BURST}
            max={MAX_BURST}
            step={1}
            value={n}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampBurst(Number(e.target.value));
              setBurst(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
