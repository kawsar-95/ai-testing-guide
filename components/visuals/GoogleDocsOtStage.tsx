"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ROUND_TRIP_MS, USERS, copiesEqual, johnOpApplied, lockWaitMs, logCount, rangeLabel, shiftChars, textsAt } from "@/lib/visuals/google-docs-ot";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const JOHN = { x: 140, y: 330 };
const LUIZ = { x: 660, y: 330 };
const SERVER = { x: 400, y: 175, w: 58 };

type Pt = readonly [number, number];
const JOHN_C: Pt = [JOHN.x, JOHN.y - 20];
const LUIZ_C: Pt = [LUIZ.x, LUIZ.y - 20];
const SERVER_C: Pt = [SERVER.x, SERVER.y];

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(centre: Pt, toward: Pt, r: number): Pt {
  const dx = toward[0] - centre[0];
  const dy = toward[1] - centre[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((centre[0] + (dx / len) * r) * 100) / 100, Math.round((centre[1] + (dy / len) * r) * 100) / 100];
}

/** Two laptops and one server: both edits, the clash, the shift, and the lock for comparison. */
export function GoogleDocsOtStage({ step, reduced, onLive }: StageProps) {
  const [on, setOn] = useState(true);
  const label = useBn("John and Luiz edit one text through a server with a revision log", "জন আর লুইজ revision log সহ একটা সার্ভারের মাধ্যমে একটা টেক্সট এডিট করে");
  const groupLabel = useBn("Transform edits", "এডিট ট্রান্সফর্ম");
  const onLabel = useBn("Transform edits: on", "ট্রান্সফর্ম এডিট: চালু");
  const offLabel = useBn("Transform edits: off", "ট্রান্সফর্ম এডিট: বন্ধ");

  const texts = textsAt(step, on);
  const equal = copiesEqual(on);
  const locked = step >= 7;
  const entries = logCount(step);
  const johnOp = johnOpApplied(on);
  const shift = shiftChars(on);
  const waitMs = lockWaitMs();

  const state = step >= 5 && step <= 6 ? "response" : step >= 2 && step <= 4 ? "request" : "idle";
  const showDots = !reduced && (step === 2 || step === 5);
  const returning = step === 5;
  const johnLink = [anchor(JOHN_C, SERVER_C, 62), anchor(SERVER_C, JOHN_C, 68)] as const;
  const luizLink = [anchor(LUIZ_C, SERVER_C, 62), anchor(SERVER_C, LUIZ_C, 68)] as const;
  const mid = (a: Pt, b: Pt): Pt => [Math.round(((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09) * 100) / 100];
  const johnMid = mid(johnLink[0], johnLink[1]);
  const luizMid = mid(luizLink[0], luizLink[1]);

  const settled = step >= 5 && step <= 6;
  const textTone = settled && equal ? "green" : "paper";
  const johnText = `“${texts.john}”`;
  const luizText = `“${texts.luiz}”`;

  let note: { en: string; bn: string } | null = null;
  if (step === 3) note = { en: "clash: old positions", bn: "সংঘাত: পুরোনো জায়গা" };
  else if (step === 4) note = on ? { en: `shift +${shift} → ${rangeLabel(johnOp)}`, bn: `সরানো +${shift} → ${rangeLabel(johnOp)}` } : { en: `no shift: stays ${rangeLabel(johnOp)}`, bn: `সরানো নেই: ${rangeLabel(johnOp)}` };
  else if (locked) note = { en: "lock: one writer", bn: "লক: একজন লেখে" };

  const logJohn = `2 · John: delete ${rangeLabel(johnOp)}`;
  const logJohnBn = `2 · জন: মুছুন ${rangeLabel(johnOp)}`;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={JOHN.x} y={JOHN.y + 28} w={104} active={step === 1 || locked} />
        <Tile x={LUIZ.x} y={LUIZ.y + 28} w={104} active={step === 1} />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={step >= 2 && step <= 5} />

        <Link id="gdocs-link-john" from={johnLink[0]} to={johnLink[1]} state={state} />
        <Link id="gdocs-link-luiz" from={luizLink[0]} to={luizLink[1]} state={state} />
        {showDots ? <Traveller path={linkPath(johnLink[0], johnLink[1])} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}
        {showDots ? <Traveller path={linkPath(luizLink[0], luizLink[1])} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}
        {locked ? <Pill className="dts-hop" x={johnMid[0]} y={johnMid[1]} en={`${ROUND_TRIP_MS} ms`} bn={`${ROUND_TRIP_MS} ms`} /> : null}
        {locked ? <Pill className="dts-hop" x={luizMid[0]} y={luizMid[1]} en={`${ROUND_TRIP_MS} ms`} bn={`${ROUND_TRIP_MS} ms`} /> : null}

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone="yellow" icon="server" active={step >= 2 && step <= 5} dim={locked} lines={[<SvgT key="a" en="Server" bn="সার্ভার" />, <SvgT key="b" en="revision log" bn="রিভিশন লগ" />]} />
        {note ? <Pill className="dts-hop" x={SERVER.x} y={SERVER.y - SERVER.w * 1.155 - 18} en={note.en} bn={note.bn} /> : null}
        {entries >= 1 ? <Pill className="dts-hop" x={SERVER.x} y={292} en="1 · Luiz: insert IT at 1" bn="1 · লুইজ: IT যোগ, জায়গা 1" tone={step >= 5 ? "green" : "paper"} /> : null}
        {entries >= 2 ? <Pill className="dts-hop" x={SERVER.x} y={324} en={logJohn} bn={logJohnBn} tone="green" /> : null}

        <IsoLaptop x={JOHN.x} y={JOHN.y} active={step === 1 || locked} />
        <IsoLaptop x={LUIZ.x} y={LUIZ.y} active={step === 1} />
        <Pill x={JOHN.x} y={232} en={johnText} bn={johnText} tone={textTone} />
        <Pill x={LUIZ.x} y={232} en={luizText} bn={luizText} tone={textTone} />
        <Pill x={JOHN.x} y={JOHN.y + 78} en="John" bn="জন" tone="green" />
        <Pill x={LUIZ.x} y={LUIZ.y + 78} en="Luiz" bn="লুইজ" tone="green" />

        {step >= 1 && step <= 6 ? <Pill className="dts-hop" x={JOHN.x} y={450} en="delete 9–11" bn="মুছুন 9–11" /> : null}
        {step >= 1 && step <= 6 ? <Pill className="dts-hop" x={LUIZ.x} y={450} en="insert IT at 1" bn="IT যোগ, জায়গা 1" /> : null}
        {locked ? <Pill className="dts-hop" x={JOHN.x} y={450} en="writing" bn="লিখছে" tone="green" /> : null}
        {locked ? <Pill className="dts-hop" x={LUIZ.x} y={450} en="read-only · waits" bn="read-only · অপেক্ষা" /> : null}

        {step === 6 ? <Pill className="dts-hop" x={400} y={478} en={equal ? "Copies match" : "Copies differ"} bn={equal ? "কপি মিলেছে" : "কপি মেলেনি"} tone={equal ? "green" : "paper"} /> : null}
        {locked ? <Pill className="dts-hop" x={400} y={478} en={`wait: ${USERS} × ${ROUND_TRIP_MS} ms = ${waitMs} ms`} bn={`অপেক্ষা: ${USERS} × ${ROUND_TRIP_MS} ms = ${waitMs} ms`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <button type="button" className="btn btn-outline" aria-pressed={on} aria-label={onLabel} onClick={() => { setOn(true); onLive(true); }}>
          <T en="Transform edits: on" bn="ট্রান্সফর্ম এডিট: চালু" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!on} aria-label={offLabel} onClick={() => { setOn(false); onLive(false); }}>
          <T en="Transform edits: off" bn="ট্রান্সফর্ম এডিট: বন্ধ" />
        </button>
      </div>
    </div>
  );
}
