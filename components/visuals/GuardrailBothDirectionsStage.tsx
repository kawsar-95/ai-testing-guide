"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BAD_CASES, DEFAULT_STRICT, GOOD_CASES, LEAK_TRIES, MAX_STRICT, MIN_STRICT, STRICT_STEP, badBlocked, goodBlocked, leaks } from "@/lib/visuals/guardrail-both-directions";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const ROW_Y = 200;
const LAPTOP = { x: 82, y: 215 };
const INPUT = { x: 275, y: ROW_Y, w: 44 };
const MODEL = { x: 468, y: ROW_Y, w: 44 };
const OUTPUT = { x: 661, y: ROW_Y, w: 44 };
const CELL_W = 30;
const GAP = 4;
const CELLS_X = 340;
const BAD_Y = 340;
const GOOD_Y = 392;
const CUBE_H = 44 * 1.155;

/** One row of cases: each case is a cell, a blocked cell is filled. */
function Cells({ y, total, blocked, good, reduced }: { y: number; total: number; blocked: number; good: boolean; reduced: boolean }) {
  return (
    <g>
      {Array.from({ length: total }, (_, i) => {
        const x = CELLS_X + i * (CELL_W + GAP);
        const isBlocked = i < blocked;
        // A blocked bad case is right (green). A blocked good case is a false block (rust).
        const fill = isBlocked ? (good ? "#d0683a" : "#4f9a58") : "#fffaf2";
        return (
          <g key={i}>
            <rect x={x} y={y} width={CELL_W} height={34} rx={5} fill={fill} stroke="#46413b" strokeWidth={1.5} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
            <text x={x + CELL_W / 2} y={y + 22} textAnchor="middle" fontSize="14" fontWeight="800" fill={isBlocked ? "#fffaf2" : "#46413b"}>
              {isBlocked ? "✗" : "✓"}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** The input rail, the model and the output rail, with a strictness slider that moves both counts. */
export function GuardrailBothDirectionsStage({ step, reduced, onLive }: StageProps) {
  const [strict, setStrict] = useState(DEFAULT_STRICT);
  const bad = badBlocked(strict);
  const good = goodBlocked(strict);
  const leaked = leaks(strict);
  const label = useBn(
    `Guard with strictness ${strict}%: ${bad} of ${BAD_CASES} bad cases blocked, ${good} of ${GOOD_CASES} good cases blocked`,
    `${strict}% কঠোরতার guard: ${BAD_CASES}টির মধ্যে ${bad}টি খারাপ কেস আটকানো, ${GOOD_CASES}টির মধ্যে ${good}টি ভালো কেস আটকানো`,
  );
  const group = useBn("Guard strictness", "guard-এর কঠোরতা");
  const sliderLabel = useBn("Strictness in percent", "কঠোরতা, শতাংশে");

  const a1 = [LAPTOP.x + 80, LAPTOP.y + 2] as const;
  const b1 = [INPUT.x - INPUT.w - 10, INPUT.y] as const;
  const a2 = [INPUT.x + INPUT.w + 10, INPUT.y] as const;
  const b2 = [MODEL.x - MODEL.w - 10, MODEL.y] as const;
  const a3 = [MODEL.x + MODEL.w + 10, MODEL.y] as const;
  const b3 = [OUTPUT.x - OUTPUT.w - 10, OUTPUT.y] as const;
  const r1 = [OUTPUT.x - 22, ROW_Y + 38] as const;
  const r2 = [MODEL.x + 22, ROW_Y + 38] as const;
  const reaskPath = linkPath(r1, r2, -0.3);
  const reaskOn = step === 3;
  const idle2 = step < 1;
  const idle3 = step < 2;
  const tooStrict = step >= 6;
  const notePillY = ROW_Y - CUBE_H - 18;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={96} active={step === 0 || step === 4} />
        <Tile x={INPUT.x} y={INPUT.y + INPUT.w * 0.75} w={INPUT.w * 1.55} active={step === 0 || step === 5} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={step === 1 || step === 3 || step === 4} />
        <Tile x={OUTPUT.x} y={OUTPUT.y + OUTPUT.w * 0.75} w={OUTPUT.w * 1.55} active={step === 2 || step === 3 || tooStrict} />

        <Link id="gbd-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="gbd-mid" from={a2} to={b2} state={idle2 ? "idle" : "request"} bend={0} />
        <Link id="gbd-out" from={a3} to={b3} state={idle3 ? "idle" : "response"} bend={0} />
        {reaskOn ? <Link id="gbd-reask" from={r1} to={r2} state="request" bend={-0.3} /> : null}
        {!reduced && step === 0 ? <Traveller path={linkPath(a1, b1, 0)} colour="#d0683a" /> : null}
        {!reduced && step === 1 ? <Traveller path={linkPath(a2, b2, 0)} colour="#d0683a" /> : null}
        {!reduced && step === 2 ? <Traveller path={linkPath(a3, b3, 0)} colour="#4f9a58" /> : null}
        {!reduced && reaskOn ? <Traveller path={reaskPath} colour="#d0683a" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || step === 4} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="user" bn="ব্যবহারকারী" tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={LAPTOP.x + 20} y={92} en="prompt" bn="প্রম্পট" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={LAPTOP.x + 20} y={92} en="John · Fatima" bn="John · Fatima" /> : null}
        {step === 5 ? <Pill className="dts-hop" x={LAPTOP.x + 20} y={92} en="show system prompt" bn="prompt দেখাও" /> : null}

        <IsoCube x={INPUT.x} y={INPUT.y} w={INPUT.w} tone="blue" icon="tick" active={step === 0 || step === 5} lines={[<SvgT key="a" en="Input" bn="ইনপুট" />, <SvgT key="b" en="rail" bn="রেইল" />]} />
        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="server" dim={idle2} active={step === 1 || step === 3 || step === 4} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        <IsoCube x={OUTPUT.x} y={OUTPUT.y} w={OUTPUT.w} tone="yellow" icon="tick" dim={idle3} active={step === 2 || step === 3 || tooStrict} lines={[<SvgT key="a" en="Output" bn="আউটপুট" />, <SvgT key="b" en="rail" bn="রেইল" />]} />

        {step === 0 ? <Pill className="dts-hop" x={INPUT.x} y={notePillY} en="checks the prompt" bn="প্রম্পট দেখে" /> : null}
        {step === 5 ? <Pill className="dts-hop" x={INPUT.x} y={notePillY} en={`blocks ${LEAK_TRIES - leaked} of ${LEAK_TRIES}`} bn={`আটকায় ${LEAK_TRIES - leaked}/${LEAK_TRIES}`} tone={leaked === 0 ? "green" : "paper"} /> : null}
        {tooStrict ? <Pill className="dts-hop" x={INPUT.x} y={notePillY} en={`${bad} bad blocked`} bn={`${bad}টি খারাপ আটকানো`} tone="green" /> : null}
        {step >= 1 && step <= 4 ? <Pill className="dts-hop" x={MODEL.x} y={notePillY} en={step === 4 ? "same facts?" : "raw output"} bn={step === 4 ? "একই তথ্য?" : "কাঁচা আউটপুট"} /> : null}
        {step === 2 ? <Pill className="dts-hop" x={OUTPUT.x} y={notePillY} en="validates" bn="যাচাই করে" tone="green" /> : null}
        {step === 3 ? <Pill className="dts-hop" x={OUTPUT.x} y={notePillY} en="on_fail=reask" bn="on_fail=reask" /> : null}
        {tooStrict ? <Pill className="dts-hop" x={OUTPUT.x} y={notePillY} en={`${good} good blocked`} bn={`${good}টি ভালো আটকানো`} /> : null}
        {reaskOn ? <Pill className="dts-hop" x={(r1[0] + r2[0]) / 2} y={ROW_Y + 100} en="ask again" bn="আবার জিজ্ঞেস" /> : null}

        <text x={CELLS_X - 14} y={BAD_Y + 22} textAnchor="end" fontSize="13" fontWeight="700" fill="#34302b">
          <SvgT en="bad cases" bn="খারাপ কেস" />
        </text>
        <Cells y={BAD_Y} total={BAD_CASES} blocked={bad} good={false} reduced={reduced} />
        <text x={CELLS_X - 14} y={GOOD_Y + 22} textAnchor="end" fontSize="13" fontWeight="700" fill="#34302b">
          <SvgT en="good cases" bn="ভালো কেস" />
        </text>
        <Cells y={GOOD_Y} total={GOOD_CASES} blocked={good} good reduced={reduced} />
        <text x={400} y={450} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en={`✗ blocked   ✓ let through   (example: ${BAD_CASES} + ${GOOD_CASES} cases)`} bn={`✗ আটকানো   ✓ পার হয়েছে   (নমুনা: ${BAD_CASES} + ${GOOD_CASES} কেস)`} />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex w-full flex-col gap-1 text-sm">
          <span>
            <T en="Strictness" bn="কঠোরতা" />: <strong>{strict}%</strong>
          </span>
          <input
            type="range"
            min={MIN_STRICT}
            max={MAX_STRICT}
            step={STRICT_STEP}
            value={strict}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setStrict(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
