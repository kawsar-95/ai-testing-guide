"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DELETE_RULES, DEFAULT_RULE, GATES, GATE_NAME, RULE_NAME, accepted, deleteBlocked, eventAt, failedGate, gateStates, rowsIn, type DeleteRule, type Gate, type GateState } from "@/lib/visuals/sql-constraints";
import { IsoCube, IsoDefs, IsoLaptop, Glyph, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 115, y: 330 };
const STUDENTS = { x: 360, y: 260, w: 56 };
const ENROLL = { x: 660, y: 260, w: 56 };
const CUBE_H = 56 * 1.155;

const A_STU: readonly [number, number] = [192, 322];
const B_STU: readonly [number, number] = [300, 288];
const A_ENR: readonly [number, number] = [192, 350];
const B_ENR: readonly [number, number] = [598, 300];
const A_FK: readonly [number, number] = [422, 262];
const B_FK: readonly [number, number] = [598, 262];
const BEND_ENR = 0.3;
const BEND_FK = 0.18;

/** Midpoint of the curve that linkPath draws, rounded so Node and the browser agree. */
function mid(a: readonly [number, number], b: readonly [number, number], bend: number): readonly [number, number] {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [Math.round((0.25 * a[0] + 0.5 * cx + 0.25 * b[0]) * 100) / 100, Math.round((0.25 * a[1] + 0.5 * cy + 0.25 * b[1]) * 100) / 100];
}

const GATE_BN: Record<Gate, string> = { notNull: "NOT NULL", unique: "UNIQUE", check: "CHECK", fk: "FOREIGN KEY" };
const STATUS: Record<GateState, { en: string; bn: string }> = {
  idle: { en: "ready", bn: "প্রস্তুত" },
  pass: { en: "pass", bn: "ঠিক" },
  fail: { en: "fail", bn: "ব্যর্থ" },
  na: { en: "not used", bn: "ব্যবহার নেই" },
};
const RULE_LABEL: Record<DeleteRule, { en: string; bn: string }> = {
  noAction: { en: "NO ACTION", bn: "NO ACTION · ডিফল্ট" },
  restrict: { en: "RESTRICT", bn: "RESTRICT · আটকানো" },
  cascade: { en: "CASCADE", bn: "CASCADE · সাথে মোছা" },
};

/** A pill that can be red: the colour of a refused row. */
function Verdict({ x, y, en, bn, ok }: { x: number; y: number; en: string; bn: string; ok: boolean }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  return (
    <g className="dts-hop">
      <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill={ok ? "#cfe3b2" : "#f3c9bd"} stroke="#1d1b18" strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

function GateBox({ gate, state, x, y }: { gate: Gate; state: GateState; x: number; y: number }) {
  const fail = state === "fail";
  const off = state === "na";
  const colour = fail ? "#b8402e" : state === "pass" ? "#4f9a58" : "#8a8176";
  return (
    <g opacity={off ? 0.5 : 1}>
      <rect x={x + 1.5} y={y + 2.5} width="168" height="44" rx="10" fill="#1d1b18" />
      <rect x={x} y={y} width="168" height="44" rx="10" fill={fail ? "#f3c9bd" : state === "pass" ? "#eaf4d8" : "#fffaf2"} stroke="#1d1b18" strokeWidth={fail ? 3 : 2} />
      {fail ? <path d={`M${x + 15} ${y + 15}L${x + 29} ${y + 29}M${x + 29} ${y + 15}L${x + 15} ${y + 29}`} stroke={colour} strokeWidth="3" strokeLinecap="round" fill="none" /> : null}
      {state === "pass" ? <Glyph name="tick" x={x + 22} y={y + 22} size={18} colour={colour} /> : null}
      {state === "idle" || off ? <circle cx={x + 22} cy={y + 22} r="5" fill="none" stroke={colour} strokeWidth="2" /> : null}
      <text x={x + 42} y={y + 19} fontSize="13" fontWeight="800" fill="#1d1b18">
        <SvgT en={GATE_NAME[gate]} bn={GATE_BN[gate]} />
      </text>
      <text x={x + 42} y={y + 35} fontSize="11" fontWeight="600" fill={colour}>
        <SvgT en={STATUS[state].en} bn={STATUS[state].bn} />
      </text>
    </g>
  );
}

/** Two tables behind four gates: one statement per step, and a switch for the delete rule. */
export function SqlConstraintsStage({ step, reduced, onLive }: StageProps) {
  const [rule, setRule] = useState<DeleteRule>(DEFAULT_RULE);
  const event = eventAt(step);
  const ok = accepted(step, rule);
  const states = gateStates(step, rule);
  const failed = failedGate(step, rule);
  const rows = rowsIn(step, rule);
  const label = useBn("Two tables with four gates that accept or reject a row", "চারটা গেটের পেছনে দুটো টেবিল, যারা রো নেয় বা ফেরত দেয়");
  const group = useBn("Delete rule", "মোছার নিয়ম");
  const labelNoAction = useBn(RULE_LABEL.noAction.en, RULE_LABEL.noAction.bn);
  const labelRestrict = useBn(RULE_LABEL.restrict.en, RULE_LABEL.restrict.bn);
  const labelCascade = useBn(RULE_LABEL.cascade.en, RULE_LABEL.cascade.bn);
  const ruleLabels = [labelNoAction, labelRestrict, labelCascade];

  const deleting = event.kind === "delete";
  const cascaded = deleting && !deleteBlocked(rule);
  const toStudents = event.table === "students";
  const toEnrollments = event.table === "enrollments";
  const rowNote = event.row;
  const fkActive = step === 5 || step === 6 || cascaded;
  const stuPath = linkPath(A_STU, B_STU);
  const enrPath = linkPath(A_ENR, B_ENR, BEND_ENR);
  const fkPath = linkPath(A_FK, B_FK, BEND_FK);
  const stuMid = mid(A_STU, B_STU, 0.18);
  const enrMid = mid(A_ENR, B_ENR, BEND_ENR);
  const fkMid = mid(A_FK, B_FK, BEND_FK);
  const showDot = !reduced && event.kind !== "none";
  const verdictY = STUDENTS.y - CUBE_H - 24;

  const verdict = (table: "students" | "enrollments") => {
    if (ok === null || event.table !== table) return null;
    if (deleting) {
      return ok ? <Verdict x={STUDENTS.x} y={verdictY} en="Deleted" bn="মোছা হলো" ok /> : <Verdict x={STUDENTS.x} y={verdictY} en={`Blocked: ${RULE_NAME[rule]}`} bn={`আটকানো: ${RULE_NAME[rule]}`} ok={false} />;
    }
    const x = table === "students" ? STUDENTS.x : ENROLL.x;
    return ok ? <Verdict x={x} y={verdictY} en="Accepted" bn="নেওয়া হলো" ok /> : <Verdict x={x} y={verdictY} en={`Rejected: ${failed ? GATE_NAME[failed] : ""}`} bn={`ফেরত: ${failed ? GATE_BN[failed] : ""}`} ok={false} />;
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={event.kind !== "none"} />
        <Tile x={STUDENTS.x} y={STUDENTS.y + 42} w={STUDENTS.w * 1.55} active={toStudents} />
        <Tile x={ENROLL.x} y={ENROLL.y + 42} w={ENROLL.w * 1.55} active={toEnrollments || cascaded} />

        <Link id="sqlc-link-students" from={A_STU} to={B_STU} state={toStudents ? "request" : "idle"} />
        <Link id="sqlc-link-enrollments" from={A_ENR} to={B_ENR} state={toEnrollments ? "request" : "idle"} bend={BEND_ENR} />
        <Link id="sqlc-link-fk" from={A_FK} to={B_FK} state={fkActive ? "request" : "idle"} />
        {showDot && toStudents ? <Traveller path={stuPath} colour="#d0683a" /> : null}
        {showDot && toEnrollments ? <Traveller path={enrPath} colour="#d0683a" /> : null}
        {showDot && cascaded ? <Traveller path={fkPath} colour="#d0683a" /> : null}
        {toStudents ? <Pill className="dts-hop" x={stuMid[0]} y={stuMid[1]} en={deleting ? "DELETE" : "INSERT"} bn={deleting ? "DELETE" : "INSERT"} /> : null}
        {toEnrollments ? <Pill className="dts-hop" x={enrMid[0]} y={enrMid[1]} en="INSERT" bn="INSERT" /> : null}
        <Pill x={fkMid[0]} y={fkMid[1]} en="FOREIGN KEY" bn="FOREIGN KEY" tone={fkActive ? "green" : "paper"} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={event.kind !== "none"} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="app" bn="অ্যাপ" tone="green" />
        {rowNote ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 92} en={rowNote} bn={rowNote} /> : null}

        <IsoCube x={STUDENTS.x} y={STUDENTS.y} w={STUDENTS.w} tone="blue" icon="db" active={toStudents} dim={cascaded} lines={[<SvgT key="n" en="students" bn="students" />, <SvgT key="c" en={`${rows.students} ${rows.students === 1 ? "row" : "rows"}`} bn={`${rows.students} রো`} />]} />
        <IsoCube x={ENROLL.x} y={ENROLL.y} w={ENROLL.w} tone="violet" icon="db" active={toEnrollments || cascaded} dim={cascaded} lines={[<SvgT key="n" en="enrollments" bn="enrollments" />, <SvgT key="c" en={`${rows.enrollments} ${rows.enrollments === 1 ? "row" : "rows"}`} bn={`${rows.enrollments} রো`} />]} />
        {verdict("students")}
        {verdict("enrollments")}
        {cascaded ? <Verdict x={ENROLL.x} y={verdictY} en="Deleted too" bn="সাথে মোছা হলো" ok /> : null}

        {GATES.map((g, i) => (
          <GateBox key={g} gate={g} state={states[g]} x={46 + i * 180} y={452} />
        ))}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {DELETE_RULES.map((r, i) => (
          <button key={r} type="button" className="btn btn-outline" aria-pressed={rule === r} aria-label={ruleLabels[i]} onClick={() => { setRule(r); onLive(r); }}>
            <T en={RULE_LABEL[r].en} bn={RULE_LABEL[r].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
