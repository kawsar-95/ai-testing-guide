"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { COPIES, writesForMove } from "@/lib/visuals/normalization";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { IconName } from "./icons";
import type { StageProps } from "./StepVisual";

type Pos = { x: number; y: number; w: number; tone: Tone; icon: IconName };

const REG: Pos = { x: 140, y: 320, w: 52, tone: "blue", icon: "steps" };
const STU: Pos = { x: 400, y: 200, w: 52, tone: "yellow", icon: "user" };
const FAC: Pos = { x: 660, y: 320, w: 52, tone: "green", icon: "db" };
const ONE: Pos = { x: 400, y: 250, w: 62, tone: "yellow", icon: "db" };

const r2 = (n: number) => Math.round(n * 100) / 100;

function anchor(from: Pos, toward: Pos): readonly [number, number] {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = from.w + 10;
  return [r2(from.x + (dx / len) * r), r2(from.y + (dy / len) * r)];
}

function mid(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [r2((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09), r2((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
}

/** Below a cube: the pill sits under its bottom corner. */
const below = (p: Pos) => r2(p.y + p.w * 1.155 + 22);
const above = (p: Pos) => r2(p.y - p.w * 1.155 - 18);

const CELL_CLASS = "#9dbde4";
const CELL_ROOM = "#f0c460";

/** A small row of cells: blue cells are classes, the amber cell is the advisor's room. */
function MiniRow({ x, y, classes }: { x: number; y: number; classes: number }) {
  const cells: number[] = Array.from({ length: classes }, (_, i) => i);
  return (
    <g>
      {cells.map((i) => (
        <rect key={i} x={x + i * 40} y={y} width={36} height={18} rx={3} fill={CELL_CLASS} stroke="#46413b" strokeWidth={1.6} />
      ))}
      <rect x={x + classes * 40} y={y} width={36} height={18} rx={3} fill={CELL_ROOM} stroke="#46413b" strokeWidth={1.6} />
    </g>
  );
}

/** Splitting one student table into Students, Registration and Faculty, then reading and writing it. */
export function NormalizationStage({ step, reduced, onLive }: StageProps) {
  const [denorm, setDenorm] = useState(false);
  const label = useBn("A student table split into normal forms, then read and updated", "একটা student টেবিল নরমাল ফর্মে ভাগ হয়ে পড়া ও আপডেট হচ্ছে");
  const group = useBn("Design", "ডিজাইন");
  const normLabel = useBn("Normalized", "নরমালাইজড (normalized)");
  const denormLabel = useBn("Denormalized", "ডিনরমালাইজড (denormalized)");
  void reduced;

  const split = step >= 2;
  const hasFaculty = step >= 3;
  const copied = denorm && step >= 4;
  const reading = step === 4 && !denorm;
  const writes = writesForMove(denorm);

  const regToStu = [anchor(REG, STU), anchor(STU, REG)] as const;
  const stuToFac = [anchor(STU, FAC), anchor(FAC, STU)] as const;
  const joinState = reading ? "request" : step === 4 ? "skipped" : "idle";
  const regPath = linkPath(regToStu[0], regToStu[1]);
  const facPath = linkPath(stuToFac[0], stuToFac[1]);
  const regMid = mid(regToStu[0], regToStu[1]);
  const facMid = mid(stuToFac[0], stuToFac[1]);

  const squares: number[] = Array.from({ length: 8 }, (_, i) => i);
  const squareFill = (i: number) => (step >= 6 ? (i === 7 ? "#d0683a" : "#7fc278") : step === 5 ? "#f0c460" : CELL_CLASS);

  const regNote = !copied ? null : step === 4 ? { en: "room is here · 0 joins", bn: "ঘর এখানে · 0 জয়েন" } : step === 5 ? { en: `${writes} rows to write`, bn: `লেখার রো ${writes}` } : { en: "1 stale copy", bn: "1 পুরোনো কপি" };
  const facNote = step === 3 ? { en: "advisor room", bn: "উপদেষ্টার ঘর" } : step === 5 ? { en: "1 row written", bn: "1 রো লেখা হলো" } : step >= 6 ? (denorm ? { en: "new room", bn: "নতুন ঘর" } : { en: "0 stale copies", bn: "0 পুরোনো কপি" }) : step === 4 ? { en: "advisor room", bn: "উপদেষ্টার ঘর" } : null;
  const stuNote = step === 2 ? { en: "advisor room", bn: "উপদেষ্টার ঘর" } : hasFaculty ? { en: "advisor_id", bn: "advisor_id" } : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {!split ? (
          <g>
            <Tile x={ONE.x} y={ONE.y + ONE.w * 0.75} w={ONE.w * 1.55} active />
            <IsoCube x={ONE.x} y={ONE.y} w={ONE.w} tone={ONE.tone} icon={ONE.icon} active lines={[<SvgT key="a" en="Student" bn="Student" />, <SvgT key="b" en="table" bn="টেবিল" />]} />
            {step === 0 ? <Pill className="dts-hop" x={ONE.x} y={above(ONE) - 2} en="Class1 · Class2 · Class3" bn="Class1 · Class2 · Class3" /> : <Pill className="dts-hop" x={ONE.x} y={above(ONE) - 2} en="1 row per class" bn="প্রতি ক্লাসে 1 রো" tone="green" />}
            <Pill x={ONE.x} y={below(ONE) + 4} en="advisor room" bn="উপদেষ্টার ঘর" />
            {step === 0 ? <MiniRow x={540} y={240} classes={3} /> : (
              <g className="dts-hop">
                <MiniRow x={580} y={214} classes={1} />
                <MiniRow x={580} y={238} classes={1} />
                <MiniRow x={580} y={262} classes={1} />
              </g>
            )}
          </g>
        ) : (
          <g>
            <Tile x={REG.x} y={REG.y + REG.w * 0.75} w={REG.w * 1.55} active={step === 2 || reading} />
            <Tile x={STU.x} y={STU.y + STU.w * 0.75} w={STU.w * 1.55} active={step === 2 || reading} />
            {hasFaculty ? <Tile x={FAC.x} y={FAC.y + FAC.w * 0.75} w={FAC.w * 1.55} active={step === 3 || step === 5 || reading} /> : null}

            <Link id="norm-link-reg" from={regToStu[0]} to={regToStu[1]} state={joinState} />
            {hasFaculty ? <Link id="norm-link-fac" from={stuToFac[0]} to={stuToFac[1]} state={joinState} /> : null}
            {reading && !reduced ? <Traveller path={regPath} colour="#d0683a" /> : null}
            {reading && !reduced && hasFaculty ? <Traveller path={facPath} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={regMid[0]} y={regMid[1]} en={reading ? "join 1" : "student_id"} bn={reading ? "জয়েন 1" : "student_id"} />
            {hasFaculty ? <Pill className="dts-hop" x={facMid[0]} y={facMid[1]} en={reading ? "join 2" : "advisor_id"} bn={reading ? "জয়েন 2" : "advisor_id"} /> : null}

            <IsoCube x={REG.x} y={REG.y} w={REG.w} tone={REG.tone} icon={REG.icon} active={step === 2} lines={[<SvgT key="a" en="Registration" bn="Registration" />]} />
            <IsoCube x={STU.x} y={STU.y} w={STU.w} tone={STU.tone} icon={STU.icon} active={step === 2} lines={[<SvgT key="a" en="Students" bn="Students" />]} />
            {hasFaculty ? <IsoCube x={FAC.x} y={FAC.y} w={FAC.w} tone={FAC.tone} icon={FAC.icon} active={step === 3 || step === 5} lines={[<SvgT key="a" en="Faculty" bn="Faculty" />]} /> : null}

            {stuNote ? <Pill className="dts-hop" x={STU.x} y={above(STU)} en={stuNote.en} bn={stuNote.bn} /> : null}
            {facNote ? <Pill className="dts-hop" x={FAC.x} y={below(FAC)} en={facNote.en} bn={facNote.bn} tone="green" /> : null}
            {regNote ? <Pill className="dts-hop" x={REG.x} y={below(REG)} en={regNote.en} bn={regNote.bn} tone={step >= 6 ? "paper" : "green"} /> : null}

            {copied ? (
              <g className="dts-hop">
                {squares.map((i) => (
                  <rect key={i} x={72 + i * 18} y={232} width={14} height={14} rx={2} fill={squareFill(i)} stroke="#46413b" strokeWidth={1.4} />
                ))}
                <Pill x={REG.x} y={204} en={`${COPIES} copies`} bn={`${COPIES} কপি`} />
              </g>
            ) : null}
          </g>
        )}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!denorm} aria-label={normLabel} onClick={() => { setDenorm(false); onLive(false); }}>
          <T en="Normalized" bn="নরমালাইজড (normalized)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={denorm} aria-label={denormLabel} onClick={() => { setDenorm(true); onLive(true); }}>
          <T en="Denormalized" bn="ডিনরমালাইজড (denormalized)" />
        </button>
      </div>
    </div>
  );
}
