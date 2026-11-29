"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BOX_DEFAULT, BOX_MAX, BOX_MIN, BOX_STEP, CYCLE_MIN, clampBox, cyclesDone, cyclesTotal, notesTaken } from "@/lib/visuals/fundamentals-experience-based";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const CHARTER = { x: 120, y: 110, w: 46 };
const LAPTOP = { x: 105, y: 300 };
const APP = { x: 400, y: 260, w: 62 };
const NOTES = { x: 400, y: 100, w: 46 };
const DEBRIEF = { x: 690, y: 250, w: 50 };
const CELL_W = 40;
const GAP = 6;

const LAPTOP_C: Pt = [LAPTOP.x, LAPTOP.y - 20];

/** A point on the edge of a shape, on the line toward another point. */
function edge(c: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((c[0] + (dx / len) * r) * 100) / 100, Math.round((c[1] + (dy / len) * r) * 100) / 100];
}

/** The middle of the curve that Link draws (a quadratic curve), moved a little off the line. */
function midOf(a: Pt, b: Pt, bend: number): Pt {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  return [Math.round((mx - ((b[1] - a[1]) * bend) / 2) * 100) / 100, Math.round((my + ((b[0] - a[0]) * bend) / 2) * 100) / 100];
}

const C_CHARTER: Pt = [CHARTER.x, CHARTER.y];
const C_APP: Pt = [APP.x, APP.y];
const C_NOTES: Pt = [NOTES.x, NOTES.y];
const C_DEBRIEF: Pt = [DEBRIEF.x, DEBRIEF.y];

// charter -> tester
const CH_A = edge(C_CHARTER, CHARTER.w + 10, LAPTOP_C);
const CH_B = edge(LAPTOP_C, 62, C_CHARTER);
// tester -> app (test) and app -> tester (result)
const GO_A = edge(LAPTOP_C, 62, C_APP);
const GO_B = edge(C_APP, APP.w + 10, LAPTOP_C);
const BACK_BEND = 0.4;
// tester -> notes
const NO_A = edge(LAPTOP_C, 62, C_NOTES);
const NO_B = edge(C_NOTES, NOTES.w + 10, LAPTOP_C);
// notes -> debrief
const DE_A = edge(C_NOTES, NOTES.w + 10, C_DEBRIEF);
const DE_B = edge(C_DEBRIEF, DEBRIEF.w + 10, C_NOTES);

function appNote(step: number): { en: string; bn: string } | null {
  if (step === 1) return { en: "exploring", bn: "ঘুরে দেখা" };
  if (step === 2) return { en: "something odd", bn: "অদ্ভুত কিছু" };
  if (step === 3) return { en: "focused test", bn: "নির্দিষ্ট টেস্ট" };
  if (step === 4) return { en: "result → next test", bn: "ফল → পরের টেস্ট" };
  if (step >= 5) return { en: "time box over", bn: "time box শেষ" };
  return null;
}

/** One exploratory session: charter, tester, app, notes, debriefing, and a slider for the time box. */
export function FundamentalsExperienceBasedStage({ step, reduced, onLive }: StageProps) {
  const [box, setBox] = useState(BOX_DEFAULT);
  const total = cyclesTotal(box);
  const done = cyclesDone(step, box);
  const notes = notesTaken(step, box);
  const note = appNote(step);

  const label = useBn(`Exploratory testing session, time box ${box} minutes, ${done} of ${total} cycles done`, `exploratory testing সেশন, time box ${box} মিনিট, ${total}টির মধ্যে ${done}টি চক্র শেষ`);
  const group = useBn("Time box", "time box");
  const sliderLabel = useBn("Time box in minutes", "মিনিটে time box");
  const valueText = useBn(`${box} minutes`, `${box} মিনিট`);

  const x0 = 400 - (total * CELL_W + (total - 1) * GAP) / 2;
  const fwdBend = BACK_BEND;
  const fwdMid = midOf(GO_A, GO_B, fwdBend);
  const backMid = midOf(GO_B, GO_A, fwdBend);
  const noMid = midOf(NO_A, NO_B, 0.18);
  const deMid = midOf(DE_A, DE_B, 0.18);

  const testing = step >= 3;
  const looping = step === 4;
  const goState = step >= 1 ? "request" : "idle";
  const backState = step >= 2 ? "response" : "idle";
  const noState = step >= 3 ? "request" : "idle";
  const deState = step >= 6 ? "request" : "idle";
  const chState = step === 0 ? "request" : "response";

  const goPath = linkPath(GO_A, GO_B, fwdBend);
  const backPath = linkPath(GO_B, GO_A, fwdBend);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CHARTER.x} y={CHARTER.y + CHARTER.w * 0.75} w={CHARTER.w * 1.55} active={step === 0} />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step >= 1 && step <= 4} />
        <Tile x={APP.x} y={APP.y + APP.w * 0.75} w={APP.w * 1.55} active={step >= 1 && step <= 4} />
        <Tile x={NOTES.x} y={NOTES.y + NOTES.w * 0.75} w={NOTES.w * 1.55} active={step === 3} />
        <Tile x={DEBRIEF.x} y={DEBRIEF.y + DEBRIEF.w * 0.75} w={DEBRIEF.w * 1.55} active={step === 6} />

        <Link id="exp-link-charter" from={CH_A} to={CH_B} state={chState} bend={0} />
        <Link id="exp-link-go" from={GO_A} to={GO_B} state={goState} bend={fwdBend} />
        <Link id="exp-link-back" from={GO_B} to={GO_A} state={backState} bend={fwdBend} />
        <Link id="exp-link-notes" from={NO_A} to={NO_B} state={noState} bend={0.18} />
        <Link id="exp-link-debrief" from={DE_A} to={DE_B} state={deState} bend={0.18} />

        {!reduced && step === 0 ? <Traveller path={linkPath(CH_A, CH_B, 0)} colour="#d0683a" /> : null}
        {!reduced && step >= 1 && step <= 4 ? <Traveller path={goPath} colour="#d0683a" /> : null}
        {!reduced && step >= 2 && step <= 4 ? <Traveller path={backPath} reverse={false} colour="#4f9a58" /> : null}
        {!reduced && step === 3 ? <Traveller path={linkPath(NO_A, NO_B, 0.18)} colour="#d0683a" /> : null}
        {!reduced && step === 6 ? <Traveller path={linkPath(DE_A, DE_B, 0.18)} colour="#d0683a" /> : null}

        {step >= 1 ? <Pill className="dts-hop" x={fwdMid[0]} y={fwdMid[1]} en={testing ? "test" : "explore"} bn={testing ? "টেস্ট" : "ঘোরা"} /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={backMid[0]} y={backMid[1]} en={testing ? "result" : "learn"} bn={testing ? "ফল" : "শেখা"} tone={looping ? "green" : "paper"} /> : null}
        {testing ? <Pill className="dts-hop" x={noMid[0]} y={noMid[1]} en="write" bn="লেখা" /> : null}
        {step >= 6 ? <Pill className="dts-hop" x={deMid[0]} y={deMid[1]} en="share" bn="শেয়ার" /> : null}

        <IsoCube x={CHARTER.x} y={CHARTER.y} w={CHARTER.w} tone="violet" icon="steps" active={step === 0} lines={[<SvgT key="a" en="Test" bn="টেস্ট" />, <SvgT key="b" en="charter" bn="চার্টার" />]} />
        <Pill className="dts-hop" x={CHARTER.x} y={CHARTER.y - CHARTER.w * 1.155 - 18} en="password reset flow" bn="পাসওয়ার্ড রিসেট ফ্লো" />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step >= 1 && step <= 4} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="tester" bn="টেস্টার" tone="green" />

        <IsoCube x={APP.x} y={APP.y} w={APP.w} tone="yellow" icon="globe" active={step >= 1 && step <= 4} dim={step === 0} lines={[<SvgT key="a" en="App" bn="অ্যাপ" />, <SvgT key="b" en="under test" bn="টেস্টের অধীনে" />]} />
        {note ? <Pill className="dts-hop" x={APP.x} y={APP.y - APP.w * 1.155 - 18} en={note.en} bn={note.bn} tone={looping ? "green" : "paper"} /> : null}

        <IsoCube x={NOTES.x} y={NOTES.y} w={NOTES.w} tone="blue" icon="db" active={step === 3} dim={step < 3} lines={[<SvgT key="a" en="Session" bn="সেশন" />, <SvgT key="b" en="sheet" bn="শিট" />]} />
        {testing ? <Pill className="dts-hop" x={NOTES.x} y={NOTES.y - NOTES.w * 1.155 - 18} en={`notes · ${notes}`} bn={`নোট · ${notes}`} /> : null}

        <IsoCube x={DEBRIEF.x} y={DEBRIEF.y} w={DEBRIEF.w} tone="green" icon="user" active={step === 6} dim={step < 6} lines={[<SvgT key="a" en="Debrief" bn="ডিব্রিফ" />, <SvgT key="b" en="stakeholders" bn="স্টেকহোল্ডার" />]} />
        {step >= 6 ? <Pill className="dts-hop" x={DEBRIEF.x} y={DEBRIEF.y + DEBRIEF.w * 1.155 + 22} en="results discussed" bn="ফল আলোচনা" tone="green" /> : null}

        {/* The time box: one cell for each cycle (example: 10 minutes). */}
        <text x={x0} y={432} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en={`time box ${box} min · 1 cycle = ${CYCLE_MIN} min (example)`} bn={`time box ${box} মিনিট · ১ চক্র = ${CYCLE_MIN} মিনিট (উদাহরণ)`} />
        </text>
        {Array.from({ length: total }, (_, i) => {
          const filled = i < done;
          const x = x0 + i * (CELL_W + GAP);
          return (
            <g key={i}>
              <rect x={x} y={442} width={CELL_W} height={34} rx={5} fill={filled ? "#4f9a58" : "none"} stroke={filled ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={filled ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              {filled ? (
                <text x={x + CELL_W / 2} y={464} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
                  {i + 1}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label>
          <T en="Time box" bn="time box" /> · {box} min{" "}
          <input
            type="range"
            min={BOX_MIN}
            max={BOX_MAX}
            step={BOX_STEP}
            value={box}
            aria-label={sliderLabel}
            aria-valuetext={valueText}
            onChange={(e) => {
              const next = clampBox(Number(e.target.value));
              setBox(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
