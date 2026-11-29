"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { PLAYS, SHARE_DEFAULT, SHARE_MAX, SHARE_MIN, SHARE_STEP, SHARE_TARGET, START_SECONDS, VIEWERS, answered, clampShare, fmt, isMeasurable, isVague, passingPlays, testRuns, verdict } from "@/lib/visuals/requirements";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const FEATURE = { x: 130, y: 170, w: 54 };
const TARGET = { x: 400, y: 170, w: 56 };
const TEST = { x: 670, y: 170, w: 54 };
const H = 1.155;

const BAR = { x0: 150, x1: 650, y: 430, h: 16 };

function edge(from: { x: number; y: number; w: number }, toX: number, dir: 1 | -1): readonly [number, number] {
  void toX;
  return [from.x + dir * (from.w + 12), from.y];
}

function midOf(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  const bend = 0.18;
  return [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2 + ((b[0] - a[0]) * bend) / 2)];
}

/** Feature, target and load test, with a slider for the measured share of plays under 3 s. */
export function RequirementsStage({ step, reduced, onLive }: StageProps) {
  const [share, setShare] = useState(SHARE_DEFAULT);
  const vague = isVague(step);
  const measurable = isMeasurable(step);
  const asked = answered(step);
  const runs = testRuns(step);
  const v = verdict(share, vague);
  const passing = passingPlays(share);

  const label = useBn("A feature turned into a target that a load test can pass or fail", "একটা ফিচার, যা লক্ষ্যে বদলে লোড টেস্টে পাস বা ফেল করে");
  const group = useBn("Share of plays that start under 3 seconds", "৩ সেকেন্ডের কম সময়ে শুরু হওয়া প্লে-র অংশ");
  const sliderLabel = useBn("Measured share of plays under 3 s (slider)", "৩ s-এর কম প্লে-র মাপা অংশ (স্লাইডার)");

  const targetTone: Tone = measurable ? "green" : vague ? "violet" : "blue";
  const targetFace = vague
    ? [<SvgT key="a" en="Target" bn="লক্ষ্য" />, <SvgT key="b" en="vague" bn="অস্পষ্ট" />]
    : measurable
      ? [<SvgT key="a" en="Target" bn="লক্ষ্য" />, <SvgT key="b" en="measurable" bn="মাপা যায়" />]
      : [<SvgT key="a" en="Target" bn="লক্ষ্য" />, <SvgT key="b" en="to write" bn="লিখতে হবে" />];

  const a1 = edge(FEATURE, TARGET.x, 1);
  const b1: readonly [number, number] = [TARGET.x - (TARGET.w + 12), TARGET.y];
  const a2 = edge(TARGET, TEST.x, 1);
  const b2: readonly [number, number] = [TEST.x - (TEST.w + 12), TEST.y];
  const m1 = midOf(a1, b1);
  const m2 = midOf(a2, b2);
  const link1 = step === 0 ? "idle" : vague ? "skipped" : measurable ? "response" : "request";
  const link2 = !runs ? "idle" : vague ? "skipped" : "request";
  const showDot1 = !reduced && step >= 1 && step <= 3;
  const showDot2 = !reduced && runs && !vague;

  const barW = BAR.x1 - BAR.x0;
  const shareX = Math.round(BAR.x0 + ((clampShare(share) - SHARE_MIN) / (SHARE_MAX - SHARE_MIN)) * barW);
  const markX = Math.round(BAR.x0 + ((SHARE_TARGET - SHARE_MIN) / (SHARE_MAX - SHARE_MIN)) * barW);
  const barColour = v === "pass" ? "#4f9a58" : v === "fail" ? "#d0683a" : "#c6bbac";
  const pillX = Math.max(130, Math.min(690, shareX));

  const questions = [
    { x: 150, on: asked >= 1, en: `${fmt(VIEWERS)} at once`, bn: `একসাথে ${fmt(VIEWERS)}` },
    { x: 400, on: asked >= 2, en: `under ${START_SECONDS} s · ${SHARE_TARGET}%`, bn: `${START_SECONDS} s-এর কম · ${SHARE_TARGET}%` },
    { x: 650, on: asked >= 3, en: "enrolled only", bn: "শুধু ভর্তি হওয়া" },
  ] as const;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={FEATURE.x} y={FEATURE.y + FEATURE.w * 0.75} w={FEATURE.w * 1.55} active={step === 0} />
        <Tile x={TARGET.x} y={TARGET.y + TARGET.w * 0.75} w={TARGET.w * 1.55} active={step >= 1 && step <= 4} />
        <Tile x={TEST.x} y={TEST.y + TEST.w * 0.75} w={TEST.w * 1.55} active={runs} />

        <Link id="req-link-ask" from={a1} to={b1} state={link1} />
        <Link id="req-link-test" from={a2} to={b2} state={link2} />
        {showDot1 ? <Traveller path={linkPath(a1, b1)} colour="#d0683a" /> : null}
        {showDot2 ? <Traveller path={linkPath(a2, b2)} colour="#d0683a" /> : null}
        {step >= 1 && !vague ? <Pill className="dts-hop" x={m1[0]} y={m1[1]} en="questions" bn="প্রশ্ন" /> : null}
        {runs && !vague ? <Pill className="dts-hop" x={m2[0]} y={m2[1]} en="test it" bn="টেস্ট করুন" /> : null}

        <IsoCube x={FEATURE.x} y={FEATURE.y} w={FEATURE.w} tone="yellow" icon="play" active={step === 0} lines={[<SvgT key="a" en="Feature" bn="ফিচার" />, <SvgT key="b" en="functional" bn="ফাংশনাল" />]} />
        <IsoCube x={TARGET.x} y={TARGET.y} w={TARGET.w} tone={targetTone} icon={measurable ? "tick" : "level"} active={step >= 1 && step <= 4} lines={targetFace} />
        <IsoCube x={TEST.x} y={TEST.y} w={TEST.w} tone="violet" icon="level" dim={!runs} active={runs && !vague} lines={[<SvgT key="a" en="Load test" bn="লোড টেস্ট" />, <SvgT key="b" en={`${fmt(VIEWERS)} users`} bn={`${fmt(VIEWERS)} ইউজার`} />]} />

        <Pill x={FEATURE.x} y={FEATURE.y + FEATURE.w * H + 22} en="watch course videos" bn="কোর্সের ভিডিও দেখা" />
        {step === 0 ? <Pill className="dts-hop" x={FEATURE.x} y={FEATURE.y - FEATURE.w * H - 18} en="no numbers yet" bn="এখনো সংখ্যা নেই" /> : null}
        {measurable ? <Pill className="dts-hop" x={TARGET.x} y={TARGET.y - TARGET.w * H - 18} en={`${fmt(VIEWERS)} · ${START_SECONDS} s · ${SHARE_TARGET}%`} bn={`${fmt(VIEWERS)} · ${START_SECONDS} s · ${SHARE_TARGET}%`} tone="green" /> : null}
        {vague ? <Pill className="dts-hop" x={TARGET.x} y={TARGET.y - TARGET.w * H - 18} en="as fast as possible" bn="যত দ্রুত সম্ভব" /> : null}
        {runs ? <Pill className="dts-hop" x={TEST.x} y={TEST.y - TEST.w * H - 18} en={vague ? "no pass line" : `${fmt(PLAYS)} plays`} bn={vague ? "পাস-রেখা নেই" : `${fmt(PLAYS)} প্লে`} /> : null}
        {runs ? (
          <Pill
            className="dts-hop"
            x={TEST.x}
            y={TEST.y + TEST.w * H + 26}
            en={v === "pass" ? "PASS" : v === "fail" ? "FAIL" : "cannot say"}
            bn={v === "pass" ? "পাস" : v === "fail" ? "ফেল" : "বলা যায় না"}
            tone={v === "pass" ? "green" : "paper"}
          />
        ) : null}

        {questions.map((q) => (q.on ? <Pill key={q.x} className="dts-hop" x={q.x} y={345} en={q.en} bn={q.bn} tone="green" /> : null))}

        {runs ? (
          <g>
            <rect x={BAR.x0 + 1.5} y={BAR.y + 2.5} width={barW} height={BAR.h} rx={8} fill="#1d1b18" />
            <rect x={BAR.x0} y={BAR.y} width={barW} height={BAR.h} rx={8} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
            <rect x={BAR.x0 + 1} y={BAR.y + 1} width={Math.max(0, shareX - BAR.x0 - 2)} height={BAR.h - 2} rx={7} fill={barColour} />
            {!vague ? <path d={`M${markX} ${BAR.y - 10}V${BAR.y + BAR.h + 10}`} stroke="#1d1b18" strokeWidth={3} strokeLinecap="round" /> : null}
            <Pill className="dts-hop" x={vague ? 400 : markX} y={BAR.y - 32} en={vague ? "no number to compare" : `target ${SHARE_TARGET}%`} bn={vague ? "তুলনার সংখ্যা নেই" : `লক্ষ্য ${SHARE_TARGET}%`} />
            <Pill x={pillX} y={BAR.y + BAR.h + 32} en={`${share}% · ${fmt(passing)} / ${fmt(PLAYS)}`} bn={`${share}% প্লে · ${fmt(passing)} / ${fmt(PLAYS)}`} tone={v === "pass" ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Plays under 3 s" bn="৩ s-এর কম প্লে" /> · {share}%
          </span>
          <input
            type="range"
            min={SHARE_MIN}
            max={SHARE_MAX}
            step={SHARE_STEP}
            value={share}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampShare(Number(e.currentTarget.value));
              setShare(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
