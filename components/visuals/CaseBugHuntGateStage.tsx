"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CHECKS,
  ROUND1_BUGS,
  ROUND2_APPROVED,
  ROUND2_CLAIMS,
  SEVERITY,
  approvedCount,
  flaggedCount,
  gateAt,
  inReport,
  rejectedCount,
  round1,
  round2,
  wrongInReport,
  type Gate,
  type Verdict,
} from "@/lib/visuals/case-bug-hunt-gate";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];
type Words = { en: string; bn: string };

const DRAFT = { x: 120, y: 300, w: 54 };
const REVIEWER = { x: 340, y: 170, w: 56 };
const GATE = { x: 545, y: 215 };
const MAIN = { x: 670, y: 370, w: 56 };

const TRAY = { left: 238, right: 560, y: 456, first: 258, step: 26, gap: 16 };

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(from: Pt, toward: Pt, r: number): Pt {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}
function middle(a: Pt, b: Pt): Pt {
  return [Math.round(((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09) * 100) / 100];
}

const DOT: Record<Verdict, string> = { draft: "#e3d8c8", flagged: "#c8483a", approved: "#4f9a58", rejected: "#fffaf2", unreviewed: "#e0a526" };

/** A pill that is red (BLOCKED). The shared Pill has only paper and green. */
function RedPill({ x, y, en, bn }: { x: number; y: number; en: string; bn: string }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  return (
    <g className="dts-hop">
      <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill="#f2b8ae" stroke="#1d1b18" strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** The gate: two posts and a bar. Closed (red) for BLOCKED, raised (green) for PASS. */
function GateBar({ gate }: { gate: Gate }) {
  const { x, y } = GATE;
  const colour = gate === "PASS" ? "#4f9a58" : gate === "BLOCKED" ? "#c8483a" : "#c6bbac";
  const bar = gate === "PASS" ? `${x - 26},${y - 32} ${x - 26},${y - 24} ${x - 2},${y - 60} ${x - 2},${y - 68}` : `${x - 26},${y - 30} ${x - 26},${y - 22} ${x + 26},${y - 22} ${x + 26},${y - 30}`;
  return (
    <g opacity={gate === "off" ? 0.45 : 1}>
      <polygon points={`${x - 30},${y - 45} ${x - 22},${y - 45} ${x - 22},${y + 12} ${x - 30},${y + 12}`} fill="#e3d8c8" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={`${x + 22},${y - 45} ${x + 30},${y - 45} ${x + 30},${y + 12} ${x + 22},${y + 12}`} fill="#e3d8c8" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      {gate === "off" ? null : <polygon points={bar} fill={colour} stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />}
    </g>
  );
}

/** The 11 claim dots: 6 of round 1, then 5 of round 2. */
function Dot({ x, v, show }: { x: number; v: Verdict | null; show: boolean }) {
  if (!show || v === null) return <circle cx={x} cy={TRAY.y} r={9} fill="none" stroke="#c6bbac" strokeWidth="1.5" strokeDasharray="3 3" />;
  return (
    <g>
      <circle cx={x} cy={TRAY.y} r={9} fill={DOT[v]} stroke={v === "rejected" ? "#c8483a" : "#46413b"} strokeWidth={v === "rejected" ? 2.2 : 1.6} />
      {v === "rejected" ? <path d={`M${x - 4} ${TRAY.y - 4}L${x + 4} ${TRAY.y + 4}M${x + 4} ${TRAY.y - 4}L${x - 4} ${TRAY.y + 4}`} stroke="#c8483a" strokeWidth="2" strokeLinecap="round" /> : null}
    </g>
  );
}

function reviewerNote(step: number, review: boolean): Words {
  if (!review) return { en: "not started", bn: "চালু হয়নি" };
  if (step === 1 || step === 4) return { en: `trying ${CHECKS} checks`, bn: `${CHECKS}টা check চালায়` };
  if (step === 2) return { en: `${flaggedCount(step, review)} FLAGGED`, bn: `${flaggedCount(step, review)}টা ফ্ল্যাগ` };
  if (step === 3) return { en: `${approvedCount(step, review)} APPROVED`, bn: `${approvedCount(step, review)}টা অনুমোদিত` };
  if (step === 5) return { en: `${rejectedCount(step, review)} REJECTED · ${ROUND2_APPROVED} OK`, bn: `${rejectedCount(step, review)}টা বাতিল · ${ROUND2_APPROVED} ঠিক` };
  return { en: "read-only", bn: "শুধু পড়া" };
}

function draftNote(step: number, review: boolean): Words | null {
  if (step === 0) return { en: `${ROUND1_BUGS} bugs drafted`, bn: `${ROUND1_BUGS}টা bug লেখা` };
  if (!review) return step === 4 ? { en: `${ROUND2_CLAIMS} code-only claims`, bn: `${ROUND2_CLAIMS}টা কোড-থেকে দাবি` } : { en: "no review", bn: "রিভিউ নেই" };
  if (step === 1) return { en: "waiting for review", bn: "রিভিউয়ের অপেক্ষা" };
  if (step === 2) return { en: `${flaggedCount(step, review)} flagged · fix`, bn: `${flaggedCount(step, review)}টা ফ্ল্যাগ · ঠিক করুন` };
  if (step === 3) return { en: "fixed and resent", bn: "ঠিক করে আবার পাঠানো" };
  if (step === 4) return { en: `${ROUND2_CLAIMS} code-only claims`, bn: `${ROUND2_CLAIMS}টা কোড-থেকে দাবি` };
  if (step === 5) return { en: `${rejectedCount(step, review)} removed`, bn: `${rejectedCount(step, review)}টা বাদ` };
  return null;
}

function mainNote(step: number, review: boolean): Words {
  if (step >= 6) {
    const n = inReport(step, review);
    return review ? { en: `${n} bugs · ${SEVERITY.high}H ${SEVERITY.medium}M ${SEVERITY.low}L`, bn: `${n}টা bug · ${SEVERITY.high}H ${SEVERITY.medium}M ${SEVERITY.low}L` } : { en: `${n} claims · unchecked`, bn: `${n}টা দাবি · যাচাই নেই` };
  }
  return review ? { en: "waits for PASS", bn: "PASS-এর অপেক্ষা" } : { en: "no gate", bn: "গেট নেই" };
}

function trayCaption(step: number, review: boolean): Words {
  if (!review) {
    if (step >= 6) return { en: `${inReport(step, review)} unchecked · ${wrongInReport(step, review)} wrong`, bn: `${inReport(step, review)}টা যাচাইহীন · ${wrongInReport(step, review)}টা ভুল` };
    return step >= 4 ? { en: "round 2 · unchecked", bn: "রাউন্ড ২ · যাচাইহীন" } : { en: "round 1 · unchecked", bn: "রাউন্ড ১ · যাচাইহীন" };
  }
  if (step <= 1) return { en: `round 1 · ${ROUND1_BUGS} drafts`, bn: `রাউন্ড ১ · ${ROUND1_BUGS}টা খসড়া` };
  if (step === 2) return { en: `${flaggedCount(step, review)} flagged`, bn: `${flaggedCount(step, review)}টা ফ্ল্যাগ` };
  if (step === 3) return { en: `${approvedCount(step, review)} approved`, bn: `${approvedCount(step, review)}টা অনুমোদিত` };
  if (step === 4) return { en: "round 2 · code-only", bn: "রাউন্ড ২ · কোড-থেকে" };
  if (step === 5) return { en: `${rejectedCount(step, review)} rejected · ${ROUND2_APPROVED} approved`, bn: `${rejectedCount(step, review)}টা বাতিল · ${ROUND2_APPROVED}টা ঠিক` };
  return { en: `${inReport(step, review)} approved → bug.md`, bn: `${inReport(step, review)}টা অনুমোদিত → bug.md` };
}

/** Draft, reviewer, gate and main session, with a switch for starting the reviewer or not. */
export function CaseBugHuntGateStage({ step, reduced, onLive }: StageProps) {
  const [review, setReview] = useState(true);
  const label = useBn("Draft bugs go to a read-only reviewer, then a PASS or BLOCKED gate, then the main session writes the report", "খসড়া bug যায় শুধু-পড়া রিভিউয়ারের কাছে, তারপর PASS বা BLOCKED গেট, তারপর মূল সেশন রিপোর্ট লেখে");
  const group = useBn("Reviewer", "রিভিউয়ার");
  const onLabel = useBn("Reviewer started", "রিভিউয়ার চালু");
  const offLabel = useBn("Reviewer off", "রিভিউয়ার বন্ধ");

  const gate = gateAt(step, review);
  const r1 = round1(step, review);
  const r2 = round2(step, review);
  const writing = step >= 6;

  const dPos: Pt = [DRAFT.x, DRAFT.y];
  const rPos: Pt = [REVIEWER.x, REVIEWER.y];
  const gPos: Pt = [GATE.x, GATE.y];
  const mPos: Pt = [MAIN.x, MAIN.y];
  const a1 = anchor(dPos, rPos, DRAFT.w + 12);
  const b1 = anchor(rPos, dPos, REVIEWER.w + 12);
  const a2 = anchor(rPos, gPos, REVIEWER.w + 12);
  const b2 = anchor(gPos, rPos, 42);
  const a3 = anchor(gPos, mPos, 42);
  const b3 = anchor(mPos, gPos, MAIN.w + 12);

  const sendActive = review && (step === 1 || step === 3 || step === 4);
  const verdictActive = review && (step === 2 || step === 3 || step === 5);
  const verdictState = gate === "BLOCKED" ? "request" : "response";
  const sendState = !review ? "skipped" : sendActive ? "request" : "idle";
  const writeState = writing ? (review ? "response" : "request") : !review ? "skipped" : "idle";

  const rNote = reviewerNote(step, review);
  const dNote = draftNote(step, review);
  const mNote = mainNote(step, review);
  const cap = trayCaption(step, review);
  const claimsOnLink = step >= 4 ? { en: `${ROUND2_CLAIMS} claims`, bn: `${ROUND2_CLAIMS}টা দাবি` } : { en: `${ROUND1_BUGS} bugs`, bn: `${ROUND1_BUGS}টা bug` };
  const checks = { en: `${CHECKS} checks`, bn: `${CHECKS}টা check` };
  const gateWords: Words | null = gate === "PASS" ? { en: "PASS", bn: "PASS" } : gate === "off" ? { en: "no gate", bn: "গেট নেই" } : gate === "idle" ? { en: "no verdict yet", bn: "রায় বাকি" } : null;

  const dotX = (i: number, second: boolean) => TRAY.first + i * TRAY.step + (second ? TRAY.gap + 0 : 0) + (second ? ROUND1_BUGS * TRAY.step : 0);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={DRAFT.x} y={DRAFT.y + DRAFT.w * 0.75} w={DRAFT.w * 1.55} active={step === 0 || step === 3} />
        <Tile x={REVIEWER.x} y={REVIEWER.y + REVIEWER.w * 0.75} w={REVIEWER.w * 1.55} active={review && (step === 1 || step === 4)} />
        <Tile x={GATE.x} y={GATE.y + 30} w={62} active={review && (step === 2 || step === 3 || step === 5)} />
        <Tile x={MAIN.x} y={MAIN.y + MAIN.w * 0.75} w={MAIN.w * 1.55} active={writing} />

        <Link id="bhg-link-draft" from={a1} to={b1} state={sendState} />
        {sendActive && !reduced ? <Traveller path={linkPath(a1, b1)} colour="#d0683a" /> : null}
        {review && step >= 1 ? <Pill className="dts-hop" x={middle(a1, b1)[0]} y={middle(a1, b1)[1]} en={claimsOnLink.en} bn={claimsOnLink.bn} /> : null}

        <Link id="bhg-link-verdict" from={a2} to={b2} state={!review ? "skipped" : verdictActive ? verdictState : "idle"} />
        {verdictActive && !reduced ? <Traveller path={linkPath(a2, b2)} colour={verdictState === "request" ? "#d0683a" : "#4f9a58"} /> : null}
        {review && (step === 1 || step === 4) ? <Pill className="dts-hop" x={middle(a2, b2)[0]} y={middle(a2, b2)[1] + 4} en={checks.en} bn={checks.bn} /> : null}

        <Link id="bhg-link-write" from={a3} to={b3} state={writeState} />
        {writing && !reduced ? <Traveller path={linkPath(a3, b3)} colour={review ? "#4f9a58" : "#d0683a"} /> : null}
        {writing ? <Pill className="dts-hop" x={middle(a3, b3)[0] + 36} y={middle(a3, b3)[1]} en={review ? "write bug.md" : "no checks"} bn={review ? "bug.md লেখা" : "কোনো check নেই"} tone={review ? "green" : "paper"} /> : null}

        <IsoCube x={DRAFT.x} y={DRAFT.y} w={DRAFT.w} tone="yellow" icon="steps" active={step === 0 || step === 3} lines={[<SvgT key="a" en="find-bug" bn="find-bug" />, <SvgT key="b" en="skill" bn="স্কিল" />]} />
        {dNote ? <Pill className="dts-hop" x={DRAFT.x} y={DRAFT.y + DRAFT.w * 1.155 + 30} en={dNote.en} bn={dNote.bn} /> : null}

        <IsoCube x={REVIEWER.x} y={REVIEWER.y} w={REVIEWER.w} tone="blue" icon="tick" dim={!review} active={review && (step === 1 || step === 4)} lines={[<SvgT key="a" en="Reviewer" bn="রিভিউয়ার" />, <SvgT key="b" en="read-only" bn="শুধু পড়া" />]} />
        <Pill className="dts-hop" x={REVIEWER.x} y={REVIEWER.y - REVIEWER.w * 1.155 - 18} en={rNote.en} bn={rNote.bn} />

        <GateBar gate={gate} />
        {gate === "BLOCKED" ? <RedPill x={GATE.x} y={GATE.y - 80} en="BLOCKED" bn="BLOCKED" /> : gateWords ? <Pill className="dts-hop" x={GATE.x} y={GATE.y - 80} en={gateWords.en} bn={gateWords.bn} tone={gate === "PASS" ? "green" : "paper"} /> : null}

        <IsoCube x={MAIN.x} y={MAIN.y} w={MAIN.w} tone="green" icon="server" active={writing} lines={[<SvgT key="a" en="Main" bn="মূল" />, <SvgT key="b" en="session" bn="সেশন" />]} />
        <Pill className="dts-hop" x={MAIN.x} y={MAIN.y + MAIN.w * 1.155 + 22} en={mNote.en} bn={mNote.bn} tone={writing && review ? "green" : "paper"} />

        <rect x={TRAY.left} y={TRAY.y - 20} width={TRAY.right - TRAY.left} height="40" rx="10" fill="#fffaf2" stroke="#46413b" strokeWidth="2" />
        {r1.map((v, i) => (
          <Dot key={`a${i}`} x={dotX(i, false)} v={v} show />
        ))}
        {Array.from({ length: ROUND2_CLAIMS }, (_, i) => (
          <Dot key={`b${i}`} x={dotX(i, true)} v={r2[i] ?? null} show={r2.length > 0} />
        ))}
        <Pill className="dts-hop" x={(TRAY.left + TRAY.right) / 2} y={TRAY.y - 38} en={cap.en} bn={cap.bn} tone={writing && review ? "green" : "paper"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={review} aria-label={onLabel} onClick={() => { setReview(true); onLive(true); }}>
          <T en="Reviewer started" bn="রিভিউয়ার চালু" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!review} aria-label={offLabel} onClick={() => { setReview(false); onLive(false); }}>
          <T en="Reviewer off" bn="রিভিউয়ার বন্ধ" />
        </button>
      </div>
    </div>
  );
}
