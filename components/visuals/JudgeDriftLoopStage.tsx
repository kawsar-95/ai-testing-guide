"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BAR_PERCENT, CASES, RUNS, casesRight, flipsSoFar, judgeTestPasses, passesSoFar, runsShown, verdicts } from "@/lib/visuals/judge-drift-loop";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CARD = { x: 95, y: 250 };
const JUDGE = { x: 430, y: 240, w: 56 };
const TEST = { x: 715, y: 240, w: 46 };
const RING = { rx: 150, ry: 100 };

/** Position of the dot for run i on the ring. Rounded so Node and the browser agree. */
function dot(i: number): readonly [number, number] {
  const a = ((-90 + 36 * i) * Math.PI) / 180;
  return [Math.round((JUDGE.x + RING.rx * Math.cos(a)) * 100) / 100, Math.round((JUDGE.y + RING.ry * Math.sin(a)) * 100) / 100];
}

/** The judge in a ring of verdicts, with a switch between a vague and a pinned judge. */
export function JudgeDriftLoopStage({ step, reduced, onLive }: StageProps) {
  const [pinned, setPinned] = useState(false);
  const runs = runsShown(step);
  const series = verdicts(pinned);
  const passes = passesSoFar(step, pinned);
  const wobbles = flipsSoFar(step, pinned) > 0;
  const testOn = step >= 6;
  const testOk = judgeTestPasses(pinned);

  const label = useBn(
    `A judge model grades one output ${runs} times, ${passes} passes, ${pinned ? "binary rubric and pinned model" : "vague rubric"}`,
    `একটা judge model একই আউটপুট ${runs} বার নম্বর দেয়, ${passes}টি পাস, ${pinned ? "বাইনারি rubric ও পিন করা model" : "অস্পষ্ট rubric"}`,
  );
  const group = useBn("Judge", "জাজ (judge)");
  const vagueLabel = useBn("Vague rubric", "অস্পষ্ট rubric");
  const pinnedLabel = useBn("Binary rubric and pinned judge", "বাইনারি rubric ও পিন করা judge");

  // The line above the ring: what the judge just did.
  let top: { en: string; bn: string } | null = null;
  if (step === 0) top = { en: "prompt built", bn: "প্রম্পট তৈরি" };
  else if (step === 1) top = { en: series[0] ? "verdict: PASS" : "verdict: FAIL", bn: series[0] ? "রায়: PASS" : "রায়: FAIL" };
  else if (step === 2) top = pinned ? { en: "PASS + reason", bn: "PASS + কারণ" } : { en: "free text → FAIL", bn: "ফ্রি টেক্সট → FAIL" };
  else if (step === 3) top = wobbles ? { en: "flipped on run 3", bn: "run 3-এ বদলাল" } : { en: "same verdict ×3", bn: "একই রায় ×3" };
  else top = { en: `${wobbles ? "wobbles" : "steady"} · ${passes} / ${runs}`, bn: `${wobbles ? "দোলে" : "স্থির"} · ${passes} / ${runs}` };

  const a1: readonly [number, number] = [CARD.x + 58, CARD.y - 2];
  const b1: readonly [number, number] = [JUDGE.x - JUDGE.w - 10, JUDGE.y];
  const path1 = linkPath(a1, b1, 0);
  const a2: readonly [number, number] = [JUDGE.x + RING.rx + 22, JUDGE.y];
  const b2: readonly [number, number] = [TEST.x - TEST.w - 10, TEST.y];
  const mid1: readonly [number, number] = [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2];
  const mid2: readonly [number, number] = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CARD.x} y={CARD.y + 52} w={74} active={step === 0} />
        <Tile x={JUDGE.x} y={JUDGE.y + JUDGE.w * 0.75} w={JUDGE.w * 1.55} active />
        <Tile x={TEST.x} y={TEST.y + TEST.w * 0.75} w={TEST.w * 1.55} active={testOn} />
        <ellipse cx={JUDGE.x} cy={JUDGE.y} rx={RING.rx} ry={RING.ry} fill="none" stroke="#c6bbac" strokeWidth="1.5" strokeDasharray="4 6" />

        <Link id="jdl-link-in" from={a1} to={b1} state="request" bend={0} />
        {!reduced && step <= 3 ? <Traveller path={path1} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={mid1[0]} y={mid1[1] + 1} en="prompt" bn="প্রম্পট" />
        <Link id="jdl-link-test" from={a2} to={b2} state={testOn ? (testOk ? "response" : "request") : "idle"} bend={0} />
        {testOn ? <Pill className="dts-hop" x={mid2[0]} y={mid2[1]} en={`×${CASES}`} bn={`×${CASES}`} /> : null}

        {/* The output card: a page standing on a tile. */}
        <polygon points={`${CARD.x - 36},${CARD.y - 56} ${CARD.x + 36},${CARD.y - 20} ${CARD.x + 36},${CARD.y + 44} ${CARD.x - 36},${CARD.y + 8}`} transform="translate(2.5 4)" fill="#1d1b18" opacity="0.18" />
        <polygon points={`${CARD.x - 36},${CARD.y - 56} ${CARD.x + 36},${CARD.y - 20} ${CARD.x + 36},${CARD.y + 44} ${CARD.x - 36},${CARD.y + 8}`} fill="#fffaf2" stroke="#46413b" strokeWidth={step === 0 ? 3.2 : 2.2} strokeLinejoin="round" />
        {[-34, -20, -6, 8, 22].map((dy, k) => (
          <line key={dy} x1={CARD.x - 24} y1={CARD.y + dy - 14} x2={CARD.x + (k === 4 ? 4 : 22)} y2={CARD.y + dy - 14 + (k === 4 ? 2 : 11)} stroke={k === 0 ? "#d0683a" : "#c6bbac"} strokeWidth="3" strokeLinecap="round" />
        ))}
        <Pill x={CARD.x} y={CARD.y + 104} en="output" bn="আউটপুট" tone="green" />

        {/* The judge and the ring of verdicts. */}
        <IsoCube x={JUDGE.x} y={JUDGE.y} w={JUDGE.w} tone="violet" icon="server" active lines={[<SvgT key="a" en="Judge" bn="জাজ" />, <SvgT key="b" en="model" bn="model" />]} />
        {Array.from({ length: RUNS }, (_, i) => {
          const [x, y] = dot(i);
          const shown = i < runs;
          const pass = series[i];
          const newest = shown && i === runs - 1;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={11} fill={shown ? (pass ? "#4f9a58" : "#d0683a") : "none"} stroke={shown ? "#46413b" : "#c6bbac"} strokeWidth={newest ? 3 : 1.5} strokeDasharray={shown ? undefined : "3 3"} />
              {shown ? (
                <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fffaf2">
                  {pass ? "✓" : "✗"}
                </text>
              ) : null}
            </g>
          );
        })}
        {top ? <Pill className="dts-hop" x={JUDGE.x} y={92} en={top.en} bn={top.bn} tone={step >= 4 && !wobbles ? "green" : "paper"} /> : null}

        {/* The rubric and the three fixes. */}
        <Pill x={270} y={400} en={pinned ? "rubric: binary" : "rubric: vague"} bn={pinned ? "rubric: বাইনারি" : "rubric: অস্পষ্ট"} tone={pinned ? "green" : "paper"} />
        <Pill x={430} y={400} en={pinned ? "model id pinned" : "model: unpinned"} bn={pinned ? "model id পিন করা" : "model: পিন নেই"} tone={pinned ? "green" : "paper"} />
        <Pill x={590} y={400} en={pinned ? "temp: low" : "temp: default"} bn={pinned ? "temp: কম" : "temp: ডিফল্ট"} tone={pinned ? "green" : "paper"} />

        {/* The judge test. */}
        <IsoCube x={TEST.x} y={TEST.y} w={TEST.w} tone="green" icon="tick" dim={!testOn} active={testOn} lines={[<SvgT key="a" en="Judge" bn="জাজ" />, <SvgT key="b" en="test" bn="টেস্ট" />]} />
        {testOn ? <Pill className="dts-hop" x={TEST.x} y={TEST.y + 82} en={`${casesRight(pinned)} / ${CASES} right`} bn={`${casesRight(pinned)} / ${CASES} ঠিক`} tone={step >= 7 && testOk ? "green" : "paper"} /> : null}
        {step >= 7 ? <Pill className="dts-hop" x={TEST.x} y={TEST.y + 118} en={testOk ? `meets ${BAR_PERCENT}%` : `under ${BAR_PERCENT}%`} bn={testOk ? `${BAR_PERCENT}% পেল` : `${BAR_PERCENT}%-এর নিচে`} tone={testOk ? "green" : "paper"} /> : null}
        {step >= 7 ? <Pill className="dts-hop" x={TEST.x} y={TEST.y - 82} en={testOk ? "test passes" : "test fails"} bn={testOk ? "টেস্ট পাস" : "টেস্ট ব্যর্থ"} tone={testOk ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!pinned} aria-label={vagueLabel} onClick={() => { setPinned(false); onLive(false); }}>
          <T en="Vague rubric" bn="অস্পষ্ট rubric" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={pinned} aria-label={pinnedLabel} onClick={() => { setPinned(true); onLive(true); }}>
          <T en="Binary + pinned" bn="বাইনারি + পিন করা" />
        </button>
      </div>
    </div>
  );
}
