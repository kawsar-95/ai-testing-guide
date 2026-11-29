"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { confidenceAt, ruleFor, sourcesAt, statusAt, timeLeftMin, TIME_BOX_MIN, type Status } from "@/lib/visuals/agentic-qa-test-charters";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 250 };
const CODE = { x: 290, y: 115, w: 50 };
const SEED = { x: 290, y: 360, w: 50 };
const TABLE = { x: 540, y: 240, w: 62 };
const BIZ = { x: 710, y: 120, w: 46 };

const STATUS_TONE: Record<Status, Tone> = { none: "blue", "to-confirm": "yellow", confirmed: "green", "suspected-defect": "violet" };
const STATUS_TEXT: Record<Status, { en: string; bn: string }> = {
  none: { en: "no rule yet", bn: "রুল নেই" },
  "to-confirm": { en: "to confirm", bn: "নিশ্চিত করতে হবে" },
  confirmed: { en: "confirmed", bn: "নিশ্চিত" },
  "suspected-defect": { en: "suspected defect", bn: "সন্দেহজনক ত্রুটি" },
};
const CONF_TEXT = {
  none: { en: "no rule yet", bn: "রুল নেই" },
  low: { en: "Confidence: Low", bn: "আস্থা: Low" },
  medium: { en: "Confidence: Medium", bn: "আস্থা: Medium" },
  high: { en: "Confidence: High", bn: "আস্থা: High" },
} as const;

/** A point on the edge of a cube or laptop, on the way to another point. */
function edge(from: readonly [number, number], toward: readonly [number, number], r: number): readonly [number, number] {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}

/** One hidden rule, the sources that back it, and the business answer that confirms it. */
export function AgenticQaTestChartersStage({ step, reduced, onLive }: StageProps) {
  const [codeOnly, setCodeOnly] = useState(false);
  const rule = ruleFor(codeOnly);
  const sources = sourcesAt(step, codeOnly);
  const conf = confidenceAt(step, codeOnly);
  const status = statusAt(step, codeOnly);
  const left = timeLeftMin(step);
  const answered = step >= 5;

  const label = useBn(
    `Rule ${rule.id}: ${sources} sources, confidence ${conf}, status ${status}`,
    `রুল ${rule.id}: ${sources}টি উৎস, আস্থা ${conf}, অবস্থা ${STATUS_TEXT[status].bn}`,
  );
  const group = useBn("Evidence", "প্রমাণ");
  const toggleText = useBn("Only the code supports it", "শুধু কোড এটাকে সমর্থন করে");

  const cCode = [CODE.x, CODE.y] as const;
  const cSeed = [SEED.x, SEED.y] as const;
  const cTable = [TABLE.x, TABLE.y] as const;
  const cBiz = [BIZ.x, BIZ.y] as const;
  const cLap = [LAPTOP.x + 20, LAPTOP.y - 10] as const;

  const a1 = edge(cCode, cTable, CODE.w + 10);
  const b1 = edge(cTable, cCode, TABLE.w + 10);
  const a2 = edge(cSeed, cTable, SEED.w + 10);
  const b2 = edge(cTable, cSeed, TABLE.w + 10);
  const a3 = edge(cTable, cBiz, TABLE.w + 10);
  const b3 = edge(cBiz, cTable, BIZ.w + 10);
  const a4 = edge(cLap, cCode, 66);
  const b4 = edge(cCode, cLap, CODE.w + 8);
  const a5 = edge(cLap, cSeed, 66);
  const b5 = edge(cSeed, cLap, SEED.w + 8);

  const codeOn = step >= 2;
  const seedOn = step >= 3;
  const bizOn = step >= 4;
  const seedFound = seedOn && !codeOnly;
  const asking = step === 4;
  const dotSeed = !reduced && step === 3 && !codeOnly;
  const dotCode = !reduced && step === 2;
  const dotBiz = !reduced && (asking || (answered && !codeOnly));

  const codeNote = step < 1 ? null : step < 2 ? { en: "a name hints", bn: "নাম থেকে আন্দাজ" } : codeOnly ? { en: "returns HTTP 208", bn: "HTTP 208 ফেরত দেয়" } : { en: "falls back to 10", bn: "10-এ ফিরে যায়" };
  const seedNote = !seedOn ? null : codeOnly ? { en: "no seed rule", bn: "সিড রুল নেই" } : { en: "min 10.00 in seed", bn: "সিডে min 10.00" };
  const bizNote = !bizOn ? null : !answered ? { en: "is this right?", bn: "এটা কি ঠিক?" } : codeOnly ? { en: "no answer yet", bn: "উত্তর আসেনি" } : { en: "yes, 10 Tk", bn: "হ্যাঁ, 10 Tk" };
  const outPill = step >= 6 ? (codeOnly ? { en: "defect report", bn: "ত্রুটির রিপোর্ট" } : { en: "test case", bn: "টেস্ট কেস" }) : { en: `CH-1 · ${TIME_BOX_MIN} min`, bn: `CH-1 · ${TIME_BOX_MIN} min` };
  const faceRule = step < 1 ? { en: "empty", bn: "খালি" } : { en: rule.short, bn: rule.short };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0 || step === 1} />
        <Tile x={CODE.x} y={CODE.y + CODE.w * 0.75} w={CODE.w * 1.55} active={step === 2} />
        <Tile x={SEED.x} y={SEED.y + SEED.w * 0.75} w={SEED.w * 1.55} active={step === 3} />
        <Tile x={TABLE.x} y={TABLE.y + TABLE.w * 0.75} w={TABLE.w * 1.55} active={answered} />
        <Tile x={BIZ.x} y={BIZ.y + BIZ.w * 0.75} w={BIZ.w * 1.55} active={bizOn} />

        <Link id="atc-link-read" from={a4} to={b4} state={step >= 1 ? "request" : "idle"} bend={0} />
        <Link id="atc-link-query" from={a5} to={b5} state={step >= 3 ? "request" : "idle"} bend={0} />
        <Link id="atc-link-code" from={a1} to={b1} state={codeOn ? "response" : "idle"} bend={0.1} />
        <Link id="atc-link-seed" from={a2} to={b2} state={seedFound ? "response" : "idle"} bend={-0.1} />
        <Link id="atc-link-biz" from={a3} to={b3} state={!bizOn ? "idle" : answered && !codeOnly ? "response" : answered ? "skipped" : "request"} bend={0.1} />
        {dotCode ? <Traveller path={linkPath(a1, b1, 0.1)} colour="#4f9a58" /> : null}
        {dotSeed ? <Traveller path={linkPath(a2, b2, -0.1)} colour="#4f9a58" /> : null}
        {dotBiz ? <Traveller path={linkPath(a3, b3, 0.1)} reverse={answered} colour={answered ? "#4f9a58" : "#d0683a"} /> : null}
        {codeOn ? <Pill className="dts-hop" x={Math.round(((a1[0] + b1[0]) / 2) * 100) / 100} y={Math.round(((a1[1] + b1[1]) / 2 - 22) * 100) / 100} en="source 1" bn="উৎস 1" tone="green" /> : null}
        {seedOn ? <Pill className="dts-hop" x={Math.round(((a2[0] + b2[0]) / 2) * 100) / 100} y={Math.round(((a2[1] + b2[1]) / 2 + 30) * 100) / 100} en={seedFound ? "source 2" : "no match"} bn={seedFound ? "উৎস 2" : "মিল নেই"} tone={seedFound ? "green" : "paper"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 1 || step === 6} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="tester" bn="টেস্টার" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y + 126} en={`${left} min left`} bn={`${left} মিনিট বাকি`} />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 100} en={outPill.en} bn={outPill.bn} tone={step >= 6 ? "green" : "paper"} />

        <IsoCube x={CODE.x} y={CODE.y} w={CODE.w} tone="blue" icon="steps" dim={!codeOn} lines={[<SvgT key="a" en="Code" bn="কোড" />]} />
        {codeNote ? <Pill className="dts-hop" x={CODE.x} y={CODE.y + CODE.w * 1.155 + 24} en={codeNote.en} bn={codeNote.bn} /> : null}

        <IsoCube x={SEED.x} y={SEED.y} w={SEED.w} tone="violet" icon="db" dim={!seedOn} lines={[<SvgT key="a" en="Seed data" bn="সিড ডেটা" />]} />
        {seedNote ? <Pill className="dts-hop" x={SEED.x} y={SEED.y + SEED.w * 1.155 + 24} en={seedNote.en} bn={seedNote.bn} tone={seedFound ? "green" : "paper"} /> : null}

        <IsoCube x={TABLE.x} y={TABLE.y} w={TABLE.w} tone={STATUS_TONE[status]} icon="tick" active lines={[<SvgT key="a" en="Rule table" bn="রুল টেবিল" />, <SvgT key="b" en={faceRule.en} bn={faceRule.bn} />]} />
        <Pill className="dts-hop" x={TABLE.x} y={TABLE.y - TABLE.w * 1.155 - 18} en={CONF_TEXT[conf].en} bn={CONF_TEXT[conf].bn} tone={conf === "high" ? "green" : "paper"} />
        <Pill className="dts-hop" x={TABLE.x} y={TABLE.y + TABLE.w * 1.155 + 24} en={STATUS_TEXT[status].en} bn={STATUS_TEXT[status].bn} tone={status === "confirmed" ? "green" : "paper"} />

        <IsoCube x={BIZ.x} y={BIZ.y} w={BIZ.w} tone="green" icon="user" dim={!bizOn} lines={[<SvgT key="a" en="Business" bn="ব্যবসা" />]} />
        {bizNote ? <Pill className="dts-hop" x={BIZ.x} y={BIZ.y - BIZ.w * 1.155 - 18} en={bizNote.en} bn={bizNote.bn} tone={answered && !codeOnly ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={codeOnly}
          aria-label={toggleText}
          onClick={() => {
            setCodeOnly(!codeOnly);
            onLive(!codeOnly);
          }}
        >
          <T en="Only the code supports it" bn="শুধু কোড এটাকে সমর্থন করে" />
        </button>
      </div>
    </div>
  );
}
