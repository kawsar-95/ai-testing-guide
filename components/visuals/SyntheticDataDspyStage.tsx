"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CHECKS, DOCUMENTS, GENERATED, REJECTED, SAMPLE, checksDone, finalSet, itemsAt, rowKept, rowStep, sampleBad } from "@/lib/visuals/synthetic-data-dspy";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; tone: Tone; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const ROW_Y = 110;
const W = 44;
const CUBES: readonly Place[] = [
  { x: 100, tone: "violet", icon: "db", face: [{ en: "Source", bn: "সোর্স" }, { en: "documents", bn: "ডকুমেন্ট" }] },
  { x: 285, tone: "yellow", icon: "steps", face: [{ en: "Questions", bn: "প্রশ্ন" }, { en: "model 1", bn: "মডেল 1" }] },
  { x: 470, tone: "blue", icon: "server", face: [{ en: "Answers", bn: "উত্তর" }, { en: "model 2", bn: "মডেল 2" }] },
  { x: 690, tone: "green", icon: "tick", face: [{ en: "Golden", bn: "গোল্ডেন" }, { en: "set", bn: "সেট" }] },
];
const LAPTOP = { x: 690, y: 400 };
const BAR_X = 190;
const BAR_UNIT = 3.6;
const BAR_TOP = 250;
const BAR_GAP = 32;
const BAR_H = 20;

const ROW_LABELS: readonly { en: string; bn: string }[] = [
  { en: "generated", bn: "তৈরি" },
  { en: CHECKS[0], bn: "সমর্থিত" },
  { en: CHECKS[1], bn: "উত্তরযোগ্য" },
  { en: CHECKS[2], bn: "আলাদা" },
];

/** A link between two cubes on the top row, from edge to edge. */
function rowAnchors(from: number, to: number): { a: readonly [number, number]; b: readonly [number, number] } {
  const r = W + 10;
  return { a: [CUBES[from].x + r, ROW_Y], b: [CUBES[to].x - r, ROW_Y] };
}

function midOf(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [(a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09];
}

/** The pipeline from documents to the golden set, with a switch for verification on or off. */
export function SyntheticDataDspyStage({ step, reduced, onLive }: StageProps) {
  const [verify, setVerify] = useState(true);
  const items = itemsAt(step, verify);
  const done = checksDone(step, verify);
  const bad = sampleBad(verify);
  const label = useBn("Pipeline from source documents to a golden set, with three checks", "সোর্স ডকুমেন্ট থেকে golden set পর্যন্ত পাইপলাইন, তিনটা যাচাইসহ");
  const group = useBn("Verification", "যাচাই");
  const onLabel = useBn("Verification on", "যাচাই চালু");
  const offLabel = useBn("Verification off", "যাচাই বন্ধ");

  const l1 = rowAnchors(0, 1);
  const l2 = rowAnchors(1, 2);
  const l3 = rowAnchors(2, 3);
  const laptopFrom: readonly [number, number] = [CUBES[3].x, ROW_Y + 62];
  const laptopTo: readonly [number, number] = [LAPTOP.x - 2, LAPTOP.y - 74];
  const laptopMid: readonly [number, number] = [(laptopFrom[0] + laptopTo[0]) / 2, (laptopFrom[1] + laptopTo[1]) / 2];
  const links = [
    { id: "l1", a: l1.a, b: l1.b, on: step >= 1, run: step === 1, pill: { en: `× ${GENERATED / DOCUMENTS}`, bn: `× ${GENERATED / DOCUMENTS}` } },
    { id: "l2", a: l2.a, b: l2.b, on: step >= 2, run: step === 2, pill: { en: "model 2", bn: "মডেল 2" } },
    { id: "l3", a: l3.a, b: l3.b, on: step >= 3, run: step >= 3 && step <= 5 && verify, pill: { en: `checks ${done}/3`, bn: `যাচাই ${done}/3` } },
  ];
  const goldenNote = { en: `golden set · ${items}`, bn: `গোল্ডেন সেট · ${items}` };
  const sampleOn = step >= 6;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        {CUBES.map((c, i) => (
          <Tile key={`tile-${i}`} x={c.x} y={ROW_Y + W * 0.75} w={W * 1.55} active={i === Math.min(step, 3) && step <= 5} />
        ))}
        <Tile x={375} y={312} w={270} />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={100} active={sampleOn && step === 6} />

        {links.map((l) => {
          const state = !l.on ? "idle" : l.id === "l3" && !verify ? "skipped" : "request";
          const mid = midOf(l.a, l.b);
          return (
            <g key={l.id}>
              <Link id={`sdd-${l.id}`} from={l.a} to={l.b} state={state} />
              {!reduced && l.run ? <Traveller path={linkPath(l.a, l.b)} colour="#d0683a" /> : null}
              {l.on && (l.id !== "l1" || step >= 1) ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={l.pill.en} bn={l.pill.bn} /> : null}
            </g>
          );
        })}
        <Link id="sdd-human" from={laptopFrom} to={laptopTo} state={sampleOn ? "request" : "idle"} bend={0} />
        {!reduced && step === 6 ? <Traveller path={linkPath(laptopFrom, laptopTo, 0)} colour="#d0683a" /> : null}
        {sampleOn ? <Pill className="dts-hop" x={laptopMid[0] + 2} y={laptopMid[1]} en={`sample ${SAMPLE}`} bn={`নমুনা ${SAMPLE}`} /> : null}

        {CUBES.map((c, i) => (
          <IsoCube
            key={`cube-${i}`}
            x={c.x}
            y={ROW_Y}
            w={W}
            tone={c.tone}
            icon={c.icon}
            active={i === Math.min(step, 3) && step <= 5}
            dim={i > 0 && step < (i === 3 ? 3 : i)}
            lines={c.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)}
          />
        ))}
        <Pill className="dts-hop" x={CUBES[0].x} y={190} en={`${DOCUMENTS} documents`} bn={`${DOCUMENTS}টা ডকুমেন্ট`} />
        {step >= 1 ? <Pill className="dts-hop" x={CUBES[1].x} y={190} en={`${GENERATED} questions`} bn={`${GENERATED}টা প্রশ্ন`} /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={CUBES[2].x} y={190} en={`${GENERATED} answers`} bn={`${GENERATED}টা উত্তর`} /> : null}
        {step >= 3 ? <Pill className="dts-hop" x={CUBES[3].x} y={36} en={goldenNote.en} bn={goldenNote.bn} tone={verify && step >= 5 ? "green" : "paper"} /> : null}

        {ROW_LABELS.map((row, r) => {
          const y = BAR_TOP + r * BAR_GAP;
          const shown = step >= rowStep(r);
          const kept = rowKept(r, verify);
          const unchecked = r > 0 && !verify;
          const goodWidth = (unchecked ? GENERATED - REJECTED : kept) * BAR_UNIT;
          const tailWidth = (GENERATED * BAR_UNIT) - goodWidth;
          return (
            <g key={row.en}>
              <text x={BAR_X - 14} y={y + 14} textAnchor="end" fontSize="12" fontWeight="700" fill="#1d1b18" opacity={shown ? 1 : 0.5}>
                <SvgT en={row.en} bn={row.bn} />
              </text>
              <rect x={BAR_X} y={y} width={GENERATED * BAR_UNIT} height={BAR_H} rx="4" fill="#f4ece0" stroke="#c6bbac" strokeWidth="1.5" strokeDasharray="5 5" />
              {shown ? (
                <g>
                  <rect x={BAR_X + 3} y={y + 4} width={goodWidth} height={BAR_H} rx="4" fill="#46413b" opacity="0.25" />
                  <rect x={BAR_X} y={y} width={goodWidth} height={BAR_H} rx="4" fill="#4f9a58" stroke="#46413b" strokeWidth="1.8" />
                  {tailWidth > 0 ? (
                    <rect x={BAR_X + goodWidth} y={y} width={tailWidth} height={BAR_H} rx="4" fill={unchecked ? "#d0683a" : "#e3d8c8"} fillOpacity={unchecked ? 0.9 : 0.6} stroke={unchecked ? "#46413b" : "#c6bbac"} strokeWidth="1.5" strokeDasharray={unchecked ? undefined : "4 4"} />
                  ) : null}
                  {unchecked && tailWidth > 40 ? (
                    <text x={BAR_X + goodWidth + tailWidth / 2} y={y + 14.5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fffaf2">
                      {REJECTED}
                    </text>
                  ) : null}
                  <text x={BAR_X + GENERATED * BAR_UNIT + 14} y={y + 14.5} fontSize="13" fontWeight="800" fill="#1d1b18">
                    {unchecked ? GENERATED : kept}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 6} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="human · reviewer" bn="মানুষ · পর্যালোচক" tone="green" />
        {sampleOn ? <Pill className="dts-hop" x={545} y={440} en={`${bad} wrong of ${SAMPLE}`} bn={`${SAMPLE}-এ ${bad}টা ভুল`} tone={verify ? "green" : "paper"} /> : null}
        {step >= 7 ? <Pill className="dts-hop" x={330} y={420} en={`no checks: ${REJECTED} of ${GENERATED} bad`} bn={`যাচাই ছাড়া: ${GENERATED}-এ ${REJECTED}টা খারাপ`} /> : null}
        {step >= 7 && !verify ? <Pill className="dts-hop" x={330} y={455} en={`set size ${finalSet(verify)}`} bn={`সেট ${finalSet(verify)}টা`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={verify} aria-label={onLabel} onClick={() => { setVerify(true); onLive(true); }}>
          <T en="Verification on" bn="যাচাই চালু" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!verify} aria-label={offLabel} onClick={() => { setVerify(false); onLive(false); }}>
          <T en="Verification off" bn="যাচাই বন্ধ" />
        </button>
      </div>
    </div>
  );
}
