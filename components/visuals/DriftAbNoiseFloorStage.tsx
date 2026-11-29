"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BUCKETS,
  CATEGORIES,
  REFUSAL_CANDIDATE,
  REFUSAL_CONTROL,
  SCORE_CANDIDATE,
  SCORE_CONTROL,
  TRAFFIC_PERCENT,
  TRAFFIC_STEPS,
  barHeight,
  candidateBuckets,
  controlBuckets,
  floorPx,
  fmtFloor,
  fmtN,
  gap,
  guardrailOk,
  isReal,
  refusalRatio,
  rerunScores,
  trafficIndex,
} from "@/lib/visuals/drift-ab-noise-floor";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 130, y: 130 };
const ROUTER = { x: 580, y: 120, w: 48 };
const CTRL = { x: 470, base: 420 };
const CAND = { x: 690, base: 420 };
const PANEL = { x: 200, top: 305, tile: 359 };

type Palette = { top: string; left: string; right: string };
const GREEN: Palette = { top: "#cfe3b2", left: "#a9d08a", right: "#8fbf6e" };
const RUST: Palette = { top: "#f6d2bb", left: "#e69a6e", right: "#d0683a" };

/** An isometric bar standing on (x, base). `top` is the y of the middle of its top face. */
function IsoBar({ x, base, h, half, palette }: { x: number; base: number; h: number; half: number; palette: Palette }) {
  const top = base - h;
  const d = half / 2;
  return (
    <g strokeLinejoin="round" stroke="#46413b" strokeWidth={2}>
      <polygon points={`${x - half},${top} ${x},${top + d} ${x},${base + d} ${x - half},${base}`} fill={palette.left} />
      <polygon points={`${x},${top + d} ${x + half},${top} ${x + half},${base} ${x},${base + d}`} fill={palette.right} />
      <polygon points={`${x},${top - d} ${x + half},${top} ${x},${top + d} ${x - half},${top}`} fill={palette.top} />
    </g>
  );
}

/** The 100 buckets as a flat isometric grid: bucket = row * 10 + column. */
function BucketGrid({ showArms }: { showArms: boolean }) {
  const W = 12;
  const cells = [];
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 10; j++) {
      const bucket = i * 10 + j;
      const cx = PANEL.x + (i - j) * W;
      const cy = PANEL.top + ((i + j) * W) / 2;
      const candidate = bucket < TRAFFIC_PERCENT;
      const mine = !showArms && i === 6 && j === 3;
      cells.push(
        <polygon
          key={bucket}
          points={`${cx},${cy - 5.25} ${cx + 10.5},${cy} ${cx},${cy + 5.25} ${cx - 10.5},${cy}`}
          fill={showArms ? (candidate ? "#d0683a" : "#7fb06a") : mine ? "#fffaf2" : "#efe6d6"}
          fillOpacity={showArms ? 0.85 : 1}
          stroke={mine ? "#1d1b18" : showArms ? "#46413b" : "#c6bbac"}
          strokeWidth={mine ? 2.4 : 1}
          strokeLinejoin="round"
        />,
      );
    }
  }
  return <g>{cells}</g>;
}

/** The router, two bars with a noise floor, and a side panel that changes with the step. */
export function DriftAbNoiseFloorStage({ step, reduced, onLive }: StageProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const idx = trafficIndex(step, picked ?? undefined);
  const n = TRAFFIC_STEPS[idx] ?? TRAFFIC_STEPS[0]!;
  const real = isReal(n);
  const showBars = step >= 2;
  const showFloor = step >= 3;
  const showVerdict = step >= 4;
  const showArms = step >= 1;

  const label = useBn(
    `Router splits users between control and candidate; ${fmtN(n)} requests per arm, noise floor ${fmtFloor(n)}, gap ${gap().toFixed(2)}`,
    `রাউটার ইউজারদের control আর candidate-এ ভাগ করে; প্রতি arm-এ ${fmtN(n)}টা অনুরোধ, নয়েজ ফ্লোর ${fmtFloor(n)}, গ্যাপ ${gap().toFixed(2)}`,
  );
  const group = useBn("Traffic", "ট্রাফিক");
  const sliderLabel = useBn("Traffic per arm", "প্রতি arm-এ ট্রাফিক");

  const ctrlH = barHeight(SCORE_CONTROL);
  const candH = barHeight(SCORE_CANDIDATE);
  const ctrlTop = CTRL.base - ctrlH;
  const candTop = CAND.base - candH;
  const fp = floorPx(n);
  const reruns = rerunScores(n);

  const a0: readonly [number, number] = [LAPTOP.x + 84, LAPTOP.y];
  const b0: readonly [number, number] = [ROUTER.x - ROUTER.w - 12, ROUTER.y + 4];
  const a1: readonly [number, number] = [ROUTER.x - 32, ROUTER.y + 52];
  const b1: readonly [number, number] = [CTRL.x, 236];
  const a2: readonly [number, number] = [ROUTER.x + 32, ROUTER.y + 52];
  const b2: readonly [number, number] = [CAND.x, 230];
  const mid = (a: readonly [number, number], b: readonly [number, number]): readonly [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const p0 = linkPath(a0, b0, 0);
  const p1 = linkPath(a1, b1, 0);
  const p2 = linkPath(a2, b2, 0);

  const panelTitle =
    step >= 7 ? { en: "score by category", bn: "ধরন অনুযায়ী স্কোর" } : step === 6 ? { en: "refusal rate", bn: "প্রত্যাখ্যানের হার" } : { en: `${BUCKETS} buckets`, bn: `${BUCKETS}টা বাকেট` };

  const refBase = 395;
  const refCtrl = REFUSAL_CONTROL * 1400;
  const refCand = REFUSAL_CANDIDATE * 1400;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={ROUTER.x} y={ROUTER.y + 36} w={74} active />
        <Tile x={PANEL.x} y={PANEL.tile} w={140} active={step === 6 || step === 7} />
        <Tile x={CTRL.x} y={CTRL.base} w={70} active={showBars} />
        <Tile x={CAND.x} y={CAND.base} w={70} active={showBars} />

        <Link id="dab-link-user" from={a0} to={b0} state={step === 0 ? "request" : "idle"} bend={0} />
        <Link id="dab-link-ctrl" from={a1} to={b1} state={showArms ? "response" : "idle"} bend={0} />
        <Link id="dab-link-cand" from={a2} to={b2} state={showArms ? "request" : "idle"} bend={0} />
        {!reduced && step === 0 ? <Traveller path={p0} colour="#d0683a" /> : null}
        {!reduced && showArms ? <Traveller path={p1} colour="#4f9a58" /> : null}
        {!reduced && showArms ? <Traveller path={p2} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={mid(a0, b0)[0]} y={mid(a0, b0)[1] - 24} en="user id → hash" bn="ইউজার id → hash" />
        {showArms ? <Pill className="dts-hop" x={mid(a1, b1)[0]} y={mid(a1, b1)[1]} en={`${controlBuckets()} buckets`} bn={`${controlBuckets()}টা বাকেট`} tone="green" /> : null}
        {showArms ? <Pill className="dts-hop" x={mid(a2, b2)[0]} y={mid(a2, b2)[1]} en={`${candidateBuckets()} buckets`} bn={`${candidateBuckets()}টা বাকেট`} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="users" bn="ব্যবহারকারী" tone="green" />

        <IsoCube x={ROUTER.x} y={ROUTER.y} w={ROUTER.w} tone="yellow" icon="user" active={step <= 1} lines={[<SvgT key="a" en="Router" bn="রাউটার" />]} />
        <Pill
          className="dts-hop"
          x={ROUTER.x}
          y={ROUTER.y - ROUTER.w * 1.155 - 18}
          en={showArms ? `TRAFFIC_PERCENT = ${TRAFFIC_PERCENT}` : "bucket = hash mod 100"}
          bn={showArms ? `শেয়ার: TRAFFIC_PERCENT = ${TRAFFIC_PERCENT}` : "বাকেট = hash mod 100"}
        />

        {/* The side panel: the buckets, then the refusal rate, then the categories. */}
        <Pill x={PANEL.x} y={262} en={panelTitle.en} bn={panelTitle.bn} />
        {step <= 5 ? <BucketGrid showArms={showArms} /> : null}
        {step === 0 ? <Pill className="dts-hop" x={PANEL.x} y={452} en="same user → same arm" bn="একই ইউজার → একই arm" tone="green" /> : null}

        {step === 6 ? (
          <g>
            <IsoBar x={110} base={refBase} h={refCtrl} half={18} palette={GREEN} />
            <IsoBar x={290} base={refBase} h={refCand} half={18} palette={RUST} />
            <Pill className="dts-hop" x={PANEL.x} y={300} en={`${refusalRatio()}× refusals`} bn={`${refusalRatio()}× প্রত্যাখ্যান`} />
            <Pill className="dts-hop" x={PANEL.x} y={350} en={guardrailOk() ? "guardrail ok" : "guardrail fails"} bn={guardrailOk() ? "গার্ডরেইল ঠিক" : "গার্ডরেইল ব্যর্থ"} />
            <Pill x={110} y={448} en={`control · ${Math.round(REFUSAL_CONTROL * 100)}%`} bn={`control · ${Math.round(REFUSAL_CONTROL * 100)}%`} tone="green" />
            <Pill x={290} y={448} en={`candidate · ${Math.round(REFUSAL_CANDIDATE * 100)}%`} bn={`candidate · ${Math.round(REFUSAL_CANDIDATE * 100)}%`} />
          </g>
        ) : null}

        {step >= 7 ? (
          <g>
            <line x1={PANEL.x} x2={PANEL.x} y1={302} y2={396} stroke="#46413b" strokeWidth={1.5} strokeDasharray="4 4" />
            {CATEGORIES.map((c, k) => {
              const y = k === 0 ? 310 : 370;
              const len = Math.abs(c.gain) * 1500;
              const x = c.gain >= 0 ? PANEL.x : PANEL.x - len;
              const sign = c.gain >= 0 ? "+" : "-";
              const text = `${c.id} (${c.share}%): ${sign}${Math.abs(c.gain).toFixed(2)}`;
              return (
                <g key={c.id}>
                  <rect x={x} y={y} width={len} height={16} rx={3} fill={c.gain >= 0 ? "#7fb06a" : "#d0683a"} stroke="#46413b" strokeWidth={2} />
                  <Pill className="dts-hop" x={PANEL.x} y={y - 20} en={text} bn={`ধরন ${text}`} tone={c.gain >= 0 ? "green" : "paper"} />
                </g>
              );
            })}
          </g>
        ) : null}

        {/* The two arms. */}
        {showBars ? (
          <g>
            <IsoBar x={CTRL.x} base={CTRL.base} h={ctrlH} half={28} palette={GREEN} />
            <IsoBar x={CAND.x} base={CAND.base} h={candH} half={28} palette={RUST} />
            <line x1={CTRL.x + 28} x2={CAND.x - 28} y1={ctrlTop} y2={ctrlTop} stroke="#1d1b18" strokeWidth={1.5} strokeDasharray="5 4" />
            <path d={`M${CAND.x - 36} ${ctrlTop}V${candTop}M${CAND.x - 42} ${candTop}H${CAND.x - 30}M${CAND.x - 42} ${ctrlTop}H${CAND.x - 30}`} fill="none" stroke="#1d1b18" strokeWidth={2} />
          </g>
        ) : null}
        {showFloor ? (
          <g>
            <rect x={CTRL.x - 28} y={ctrlTop - fp} width={CAND.x - CTRL.x + 56} height={fp} fill="#e0b040" fillOpacity={0.4} stroke="#b8892a" strokeWidth={1.5} strokeDasharray="6 4" />
            {reruns.map((score, k) => (
              <circle key={k} cx={CTRL.x - 18 + k * 9} cy={CTRL.base - barHeight(score)} r={3.5} fill="#fffaf2" stroke="#1d1b18" strokeWidth={1.6} />
            ))}
          </g>
        ) : null}

        {showBars ? <Pill className="dts-hop" x={580} y={232} en={`gap +${gap().toFixed(2)}`} bn={`গ্যাপ +${gap().toFixed(2)}`} /> : null}
        {showFloor ? <Pill className="dts-hop" x={580} y={282} en={`floor ${fmtFloor(n)}`} bn={`ফ্লোর ${fmtFloor(n)}`} /> : null}
        {showVerdict ? <Pill className="dts-hop" x={580} y={335} en={real ? "gap is real" : "inside the noise"} bn={real ? "গ্যাপ আসল" : "নয়েজের ভেতরে"} tone={real ? "green" : "paper"} /> : null}
        {showVerdict ? <Pill className="dts-hop" x={580} y={375} en={`n = ${fmtN(n)} / arm`} bn={`n = ${fmtN(n)} / arm`} /> : null}
        {showBars ? <Pill className="dts-hop" x={580} y={455} en="axis from 0.60" bn="অক্ষ শুরু 0.60" /> : null}

        <Pill x={CTRL.x} y={480} en="control" bn="কন্ট্রোল" tone="green" />
        <Pill x={CAND.x} y={480} en="candidate" bn="ক্যান্ডিডেট" />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span>
            <T en="Traffic per arm" bn="প্রতি arm-এ ট্রাফিক" />
          </span>
          <input
            type="range"
            min={0}
            max={TRAFFIC_STEPS.length - 1}
            step={1}
            value={idx}
            aria-label={sliderLabel}
            aria-valuetext={`${fmtN(n)}`}
            onChange={(e) => {
              const value = Number(e.target.value);
              setPicked(value);
              onLive(value);
            }}
          />
          <strong>{fmtN(n)}</strong>
        </label>
      </div>
    </div>
  );
}
