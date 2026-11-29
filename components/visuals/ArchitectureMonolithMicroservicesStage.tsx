"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  LEVEL_NAMES,
  MAX_LEVEL,
  MIN_LEVEL,
  MODULE_IDS,
  clampLevel,
  crossesNetwork,
  defaultLevel,
  deployUnits,
  isOut,
  movedOut,
  networkCalls,
  undoSteps,
  type ModuleId,
} from "@/lib/visuals/architecture-monolith-microservices";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Bi = { en: string; bn: string };
type Box = readonly [number, number, number, number];
type Pt = readonly [number, number];

const W = 50;
const POS: Record<ModuleId, Pt> = { user: [250, 145], course: [250, 305], payment: [470, 225], notification: [650, 225] };
const FACE: Record<ModuleId, { tone: Tone; icon: IconName; name: Bi }> = {
  user: { tone: "violet", icon: "user", name: { en: "User", bn: "ইউজার" } },
  course: { tone: "yellow", icon: "steps", name: { en: "Course", bn: "কোর্স" } },
  payment: { tone: "green", icon: "tick", name: { en: "Payment", bn: "পেমেন্ট" } },
  notification: { tone: "blue", icon: "globe", name: { en: "Notification", bn: "নোটিফিকেশন" } },
};
/** Each module's own database, and the one database of the main application. */
const OWN_DB: Record<ModuleId, Pt> = { user: [140, 145], course: [140, 305], payment: [560, 225], notification: [748, 225] };
const MAIN_DB: Pt = [140, 225];
const BIG: Pt = [300, 225];
const BIG_W = 80;
const LAPTOP = { x: 105, y: 440 };
const SHARED_DB: Pt = [360, 195];

/** The room a cube needs, with space for a note above (user, services) or below (course). */
function cubeBox(id: ModuleId): Box {
  const [x, y] = POS[id];
  return id === "course" ? [x - 56, y - 58, x + 56, y + 88] : [x - 56, y - 90, x + 56, y + 58];
}
function dbBox(p: Pt): Box {
  return [p[0] - 23, p[1] - 24, p[0] + 23, p[1] + 24];
}
const BIG_BOX: Box = [BIG[0] - BIG_W - 2, BIG[1] - 98, BIG[0] + BIG_W + 2, BIG[1] + 128];

type Unit = { key: string; boxes: Box[]; db: Pt | null };

/** The deploy units at a level: the main application first, then each service that moved out. */
function unitsFor(level: number, showDb: boolean): Unit[] {
  if (level === 0) return [{ key: "main", boxes: [BIG_BOX], db: showDb ? MAIN_DB : null }];
  const out = movedOut(level);
  const members = MODULE_IDS.filter((id) => !out.includes(id));
  const mainDb = members.includes("user") ? MAIN_DB : OWN_DB.course;
  const list: Unit[] = [{ key: "main", boxes: members.map(cubeBox), db: showDb ? mainDb : null }];
  for (const id of out) list.push({ key: id, boxes: [cubeBox(id)], db: showDb ? OWN_DB[id] : null });
  return list;
}

function hull(unit: Unit): Box {
  const boxes = unit.db ? [...unit.boxes, dbBox(unit.db)] : unit.boxes;
  const pad = 6;
  return [Math.min(...boxes.map((b) => b[0])) - pad, Math.min(...boxes.map((b) => b[1])) - pad, Math.max(...boxes.map((b) => b[2])) + pad, Math.max(...boxes.map((b) => b[3])) + pad];
}

/** A small database cylinder, centred on (x, y). */
function Database({ x, y, tone = "paper" }: { x: number; y: number; tone?: "paper" | "green" }) {
  const fill = tone === "green" ? "#eaf4d8" : "#fffaf2";
  return (
    <g>
      <path d={`M${x - 20} ${y - 14}v28a20 7 0 0 0 40 0v-28`} fill={fill} stroke="#46413b" strokeWidth={2} strokeLinejoin="round" />
      <ellipse cx={x} cy={y - 14} rx={20} ry={7} fill="#ffffff" stroke="#46413b" strokeWidth={2} />
      <text x={x} y={y + 9} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
        <SvgT en="DB" bn="ডিবি" />
      </text>
    </g>
  );
}

/** The note above or below a module at a step, or null. */
function moduleNote(id: ModuleId, step: number, level: number): { text: Bi; green?: boolean } | null {
  if (level === 0) return null;
  if (id === "user") {
    if (step === 1) return { text: { en: "clear interfaces", bn: "স্পষ্ট ইন্টারফেস" } };
    if (step === 4 && !isOut("user", level)) return { text: { en: "stays in the app", bn: "অ্যাপেই থাকে" } };
  }
  if (id === "course") {
    if (step === 4 && !isOut("course", level)) return { text: { en: "stays in the app", bn: "অ্যাপেই থাকে" } };
    if (step === 5) return { text: { en: "enroll fails", bn: "এনরোল ব্যর্থ" } };
  }
  if (id === "payment") {
    if (step === 3 && isOut("payment", level)) return { text: { en: "own team, own DB", bn: "নিজস্ব টিম, DB" } };
    if (step === 5) return { text: { en: "payment ok", bn: "পেমেন্ট ঠিক" }, green: true };
  }
  if (id === "notification" && step === 2 && isOut("notification", level)) return { text: { en: "runs in background", bn: "ব্যাকগ্রাউন্ডে চলে" } };
  return null;
}

function bottomNote(step: number, level: number): Bi | null {
  if (step === 2 || step === 3) return { en: "Strangler Fig: one piece at a time", bn: "Strangler Fig: একটা একটা করে" };
  if (step === 4) return { en: "course + user stay in the modular monolith", bn: "কোর্স + ইউজার মডিউলার মনোলিথে থাকে" };
  if (step === 5) return undoSteps(level) > 0 ? { en: "no one ACID transaction: saga undo", bn: "একটা ACID transaction নেই: saga আনডু" } : { en: "one transaction rolls back", bn: "একটাই transaction রোলব্যাক" };
  if (step === 6) return level >= 2 ? { en: "shared database: services are coupled", bn: "শেয়ার্ড ডেটাবেস: সার্ভিস বাঁধা" } : { en: "one unit, one database", bn: "একটা ইউনিট, একটা ডেটাবেস" };
  return null;
}

const ACTIVE_BY_STEP: readonly (ModuleId | null)[] = [null, null, "notification", "payment", "course", "course", null];

/** One LMS drawn at five split levels, with a slider to move from monolith to microservices. */
export function ArchitectureMonolithMicroservicesStage({ step, reduced, onLive }: StageProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const level = picked === null ? defaultLevel(step) : clampLevel(picked);
  const units = deployUnits(level);
  const calls = networkCalls(level);
  const shared = step === 6 && units > 1;
  const showDb = !shared;
  const list = unitsFor(level, showDb);
  const active = ACTIVE_BY_STEP[Math.max(0, Math.min(step, ACTIVE_BY_STEP.length - 1))] ?? null;
  const levelName = LEVEL_NAMES[level] ?? LEVEL_NAMES[0];

  const label = useBn(
    `One LMS at split level ${level}: ${levelName.en}, ${units} deploy units, ${calls} network calls in a checkout`,
    `একটা LMS, ভাগের স্তর ${level}: ${levelName.bn}, ${units}টা ডিপ্লয় ইউনিট, চেকআউটে ${calls}টা নেটওয়ার্ক কল`,
  );
  const groupLabel = useBn("Split level", "ভাগের স্তর");
  const sliderLabel = useBn("Split level slider", "ভাগের স্তর স্লাইডার (slider)");
  const valueText = useBn(levelName.en, levelName.bn);
  const noteText = bottomNote(step, level);

  const order = [...list].sort((a, b) => hull(a)[0] - hull(b)[0] || hull(a)[1] - hull(b)[1]);
  const course = POS.course;
  const targetEnd: Pt = level === 0 ? [BIG[0] - BIG_W - 8, BIG[1] + 37] : [course[0] - W - 10, course[1] + 17];
  const laptopA: Pt = [LAPTOP.x + 55, LAPTOP.y - 32];
  const laptopPath = linkPath(laptopA, targetEnd, 0.12);

  // Calls of one checkout, in checkout order: the user check, the payment, the notification.
  const checkout: readonly ModuleId[] = ["user", "payment", "notification"];
  const crossing = checkout.filter((id) => crossesNetwork(id, level));
  const LINK: Record<string, { a: Pt; b: Pt; bend: number }> = {
    user: { a: [250, 244], b: [250, 208], bend: 0 },
    payment: { a: [310, 285], b: [410, 240], bend: 0 },
    notification: { a: [310, 318], b: [590, 244], bend: 0.18 },
  };
  const undoA: Pt = [304, 266];
  const undoB: Pt = [412, 214];
  const showUndo = step === 5 && undoSteps(level) > 0;
  const midOf = (id: string, shift = 0): Pt => {
    const l = LINK[id];
    const cx = (l.a[0] + l.b[0]) / 2 - (l.b[1] - l.a[1]) * l.bend;
    const cy = (l.a[1] + l.b[1]) / 2 + (l.b[0] - l.a[0]) * l.bend;
    return [(l.a[0] + l.b[0]) / 4 + cx / 2 + shift, (l.a[1] + l.b[1]) / 4 + cy / 2];
  };

  const bigNote: Bi = { en: "one code base, one unit", bn: "একটা কোড বেস, একটা ইউনিট" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 540" fontFamily="inherit">
        <IsoDefs />

        {/* The deploy units: a dashed frame and a number for each. */}
        {order.map((unit, i) => {
          const [x0, y0, x1, y1] = hull(unit);
          return (
            <g key={unit.key}>
              <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={16} fill="#fffaf2" fillOpacity={0.4} stroke="#46413b" strokeWidth={2} strokeDasharray="7 5" />
              <circle cx={x0} cy={y0} r={12} fill="#1d1b18" />
              <text x={x0} y={y0 + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fffaf2">
                {i + 1}
              </text>
            </g>
          );
        })}

        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        {level === 0 ? (
          <Tile x={BIG[0]} y={BIG[1] + BIG_W * 0.75} w={BIG_W * 1.55} active />
        ) : (
          MODULE_IDS.map((id) => <Tile key={id} x={POS[id][0]} y={POS[id][1] + W * 0.75} w={W * 1.55} active={active === id} />)
        )}

        {/* Links: the student to the app, then the calls of one checkout. */}
        <Link id="amm-link-student" from={laptopA} to={targetEnd} state="request" bend={0.12} />
        {!reduced ? <Traveller path={laptopPath} colour="#d0683a" /> : null}

        {level >= 1
          ? checkout.map((id) => {
              const l = LINK[id];
              const cross = crossesNetwork(id, level);
              const paid = step === 5 && id === "payment";
              const state = cross ? (paid ? "response" : "request") : "skipped";
              const path = linkPath(l.a, l.b, l.bend);
              return (
                <g key={id}>
                  <Link id={`amm-link-${id}`} from={l.a} to={l.b} state={state} bend={l.bend} />
                  {!reduced && cross && !paid ? <Traveller path={path} colour="#d0683a" /> : null}
                </g>
              );
            })
          : null}
        {showUndo ? (
          <g>
            <Link id="amm-link-undo" from={undoA} to={undoB} state="request" bend={-0.14} />
            {!reduced ? <Traveller path={linkPath(undoA, undoB, -0.14)} colour="#d0683a" /> : null}
          </g>
        ) : null}

        {/* The shared database of step 7: one cylinder that every module reaches. */}
        {shared ? (
          <g>
            {MODULE_IDS.map((id) => {
              const ends: Record<ModuleId, { from: Pt; to: Pt; bend: number }> = {
                user: { from: [SHARED_DB[0] - 23, SHARED_DB[1] - 8], to: [302, 176], bend: 0 },
                course: { from: [SHARED_DB[0] - 12, SHARED_DB[1] + 22], to: [296, 262], bend: 0 },
                payment: { from: [SHARED_DB[0] + 23, SHARED_DB[1] + 4], to: [414, 218], bend: 0 },
                notification: { from: [SHARED_DB[0], SHARED_DB[1] - 22], to: [640, 170], bend: -0.45 },
              };
              const e = ends[id];
              return <path key={id} d={linkPath(e.from, e.to, e.bend)} fill="none" stroke="#d0683a" strokeWidth={2.5} strokeDasharray="2 5" strokeLinecap="round" />;
            })}
          </g>
        ) : null}

        {/* The objects. */}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="student" bn="শিক্ষার্থী" tone="green" />

        {level === 0 ? (
          <g>
            <IsoCube x={BIG[0]} y={BIG[1]} w={BIG_W} tone="yellow" icon="server" active lines={[<SvgT key="a" en="LMS" bn="এলএমএস" />]} />
            <Pill className="dts-hop" x={BIG[0]} y={BIG[1] + BIG_W * 1.155 + 22} en={bigNote.en} bn={bigNote.bn} />
          </g>
        ) : (
          MODULE_IDS.map((id) => {
            const [x, y] = POS[id];
            const f = FACE[id];
            const note = moduleNote(id, step, level);
            const noteY = id === "course" ? y + W * 1.155 + 22 : y - W * 1.155 - 18;
            return (
              <g key={id}>
                <IsoCube x={x} y={y} w={W} tone={f.tone} icon={f.icon} active={active === id} lines={[<SvgT key="a" en={f.name.en} bn={f.name.bn} />]} />
                {note ? <Pill className="dts-hop" x={x} y={noteY} en={note.text.en} bn={note.text.bn} tone={note.green ? "green" : "paper"} /> : null}
              </g>
            );
          })
        )}

        {list.map((unit) => (unit.db ? <Database key={`db-${unit.key}`} x={unit.db[0]} y={unit.db[1]} tone={unit.key === "main" ? "paper" : "green"} /> : null))}
        {shared ? <Database x={SHARED_DB[0]} y={SHARED_DB[1]} /> : null}

        {/* One pill on each call that crosses the network, numbered in checkout order. */}
        {level >= 1
          ? crossing.map((id, i) => {
              if (step === 5 && id === "payment") return null;
              const m = midOf(id);
              return <Pill key={id} className="dts-hop" x={m[0]} y={m[1]} en={`call ${i + 1}`} bn={`কল ${i + 1}`} />;
            })
          : null}
        {showUndo ? <Pill className="dts-hop" x={360} y={238} en="undo payment" bn="পেমেন্ট আনডু" /> : null}

        {noteText ? <Pill className="dts-hop" x={480} y={492} en={noteText.en} bn={noteText.bn} tone={step === 6 && level >= 2 ? "paper" : "green"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontWeight: 700 }}>
            <T en="Split level" bn="ভাগের স্তর" />
          </span>
          <input
            type="range"
            min={MIN_LEVEL}
            max={MAX_LEVEL}
            step={1}
            value={level}
            aria-label={sliderLabel}
            aria-valuetext={valueText}
            onChange={(e) => {
              const v = clampLevel(Number(e.target.value));
              setPicked(v);
              onLive(v);
            }}
          />
          <span>
            <T en={levelName.en} bn={levelName.bn} />
          </span>
        </label>
      </div>
    </div>
  );
}
