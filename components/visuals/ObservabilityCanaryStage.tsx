"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BASELINE,
  CHUNK_IDS,
  DEFAULT_WINDOW,
  MAX_WINDOW,
  MIN_WINDOW,
  OWNER,
  POINTS,
  THRESHOLD,
  UPDATE_AT,
  clampWindow,
  firedSoFar,
  fmt,
  isFalseAlarm,
  scores,
  visibleCount,
} from "@/lib/visuals/observability-canary";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller } from "./iso";
import type { StageProps } from "./StepVisual";

const X0 = 110;
const DX = 45;
const px = (i: number) => X0 + i * DX;
/** Score in hundredths to a y coordinate (70 at the axis, 95 near the top of the plot). */
const py = (s: number) => Math.round((450 - (s - 70) * 6.8) * 100) / 100;

const MODEL = { x: 90, y: 105, w: 48 };
const APP = { x: 290, y: 105, w: 48 };
const ALERT = { x: 690, y: 105, w: 48 };
const CARD = { x: 490 };

const CATEGORIES: readonly { en: string; bn: string; rare?: boolean }[] = [
  { en: "refund", bn: "রিফান্ড" },
  { en: "account", bn: "অ্যাকাউন্ট" },
  { en: "shipping", bn: "শিপিং" },
  { en: "compliance", bn: "কমপ্লায়েন্স", rare: true },
  { en: "out_of_scope", bn: "সীমার বাইরে" },
];
const pillWidth = (en: string, bn: string) => Math.max(en.length, bn.length) * 7.4 + 24;

/** A time axis with the canary score line, the model that changes silently, and the alert with its owner. */
export function ObservabilityCanaryStage({ step, reduced, onLive }: StageProps) {
  const [windowH, setWindowH] = useState(DEFAULT_WINDOW);
  const [update, setUpdate] = useState(true);
  const live = { window: windowH, update };
  const series = scores(update);
  const shown = visibleCount(step);
  const fired = firedSoFar(step, live);
  const updated = update && step >= 5;
  const realFire = fired.find((i) => i >= UPDATE_AT && update);
  const noiseShown = shown > 4;
  const noiseFired = fired.includes(4);
  const anyFired = fired.length > 0;
  const paged = step >= 7 && anyFired;

  const label = useBn("Canary scores over time, the model, the alert and its owner", "সময়ের সাথে ক্যানারির স্কোর, মডেল, অ্যালার্ট আর তার owner");
  const controls = useBn("Alert window and silent update", "অ্যালার্ট উইন্ডো আর নীরব আপডেট");
  const sliderLabel = useBn("Alert window in hours", "অ্যালার্ট উইন্ডো, ঘণ্টায়");
  const updateLabel = useBn("Silent model update", "নীরব মডেল আপডেট");

  const pts = series.slice(0, shown);
  const line = pts.map((s, i) => `${i === 0 ? "M" : "L"}${px(i)} ${py(s)}`).join("");

  // Category pills for the sampling step, laid out in one centred row.
  const gap = 10;
  const widths = CATEGORIES.map((c) => pillWidth(c.en, c.bn));
  const rowW = widths.reduce((a, b) => a + b, 0) + gap * (CATEGORIES.length - 1);
  let cursor = 400 - rowW / 2;
  const catX = widths.map((w) => {
    const c = cursor + w / 2;
    cursor += w + gap;
    return Math.round(c * 100) / 100;
  });

  const alertTone = anyFired && step >= 6 ? "yellow" : "green";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* tiles under the objects */}
        <Tile x={MODEL.x} y={MODEL.y + 36} w={74} active={step === 5 && update} />
        <Tile x={APP.x} y={APP.y + 36} w={74} active={step === 0} />
        <Tile x={CARD.x} y={172} w={82} active={step === 0} />
        <Tile x={ALERT.x} y={ALERT.y + 36} w={74} active={step >= 6 && anyFired} />

        {/* model, app, trace card, alert */}
        <Link id="obs-link-model" from={[MODEL.x + 52, MODEL.y]} to={[APP.x - 52, APP.y]} state={step <= 1 ? "request" : "idle"} />
        <Link id="obs-link-trace" from={[APP.x + 52, APP.y]} to={[CARD.x - 84, APP.y]} state={step <= 1 ? "request" : "idle"} />
        {!reduced && step <= 1 ? <Traveller path={`M${MODEL.x + 52} ${MODEL.y}L${APP.x - 52} ${APP.y}`} /> : null}
        {!reduced && step <= 1 ? <Traveller path={`M${APP.x + 52} ${APP.y}L${CARD.x - 84} ${APP.y}`} /> : null}

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone={updated ? "yellow" : "violet"} icon="server" active={step === 5 && update} lines={[<SvgT key="m" en="Model" bn="মডেল" />, <SvgT key="i" en="id: v1" bn="id: v1" />]} />
        <IsoCube x={APP.x} y={APP.y} w={APP.w} tone="blue" icon="globe" active={step === 0} lines={[<SvgT key="a" en="Your app" bn="আপনার অ্যাপ" />]} />
        <IsoCube x={ALERT.x} y={ALERT.y} w={ALERT.w} tone={alertTone} icon="level" dim={step < 3} active={step >= 6 && anyFired} lines={[<SvgT key="l" en="Alert" bn="অ্যালার্ট" />]} />

        {step >= 5 ? (
          updated ? (
            <Pill className="dts-hop" x={100} y={198} en="same id, new weights" bn="একই id, নতুন weights" tone="paper" />
          ) : (
            <Pill className="dts-hop" x={100} y={198} en="no update" bn="আপডেট নেই" tone="green" />
          )
        ) : null}

        <rect x={CARD.x - 80 + 2} y={52 + 3} width={160} height={106} rx={14} fill="#1d1b18" />
        <rect x={CARD.x - 80} y={52} width={160} height={106} rx={14} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
        <Pill x={CARD.x} y={72} en="question" bn="প্রশ্ন" />
        <Pill x={CARD.x} y={105} en={`chunks ${CHUNK_IDS.join(" · ")}`} bn={`চাংক ${CHUNK_IDS.join(" · ")}`} tone="green" />
        <Pill x={CARD.x} y={138} en="latency · tokens" bn="latency · টোকেন" />

        {step >= 3 ? (
          <>
            <Pill className="dts-hop" x={ALERT.x} y={200} en={`threshold ${fmt(THRESHOLD)} · ${windowH} h`} bn={`সীমা ${fmt(THRESHOLD)} · ${windowH} h`} />
            <Pill
              className="dts-hop"
              x={ALERT.x}
              y={24}
              en={paged ? `paged: ${OWNER}` : `owner: ${OWNER}`}
              bn={paged ? `পেজ: ${OWNER}` : `মালিক: ${OWNER}`}
              tone={paged ? "green" : "paper"}
            />
          </>
        ) : null}

        {/* the chart panel */}
        <rect x={52} y={236} width={700} height={246} rx={16} fill="#1d1b18" />
        <rect x={50} y={233} width={700} height={246} rx={16} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
        <path d={`M90 462H722`} stroke="#46413b" strokeWidth={1.5} fill="none" />
        {Array.from({ length: POINTS }, (_, i) => (
          <path key={i} d={`M${px(i)} 462v5`} stroke="#46413b" strokeWidth={1.2} />
        ))}
        <text x={90} y={476} fontSize={11} fontWeight={600} fill="#46413b">
          <SvgT en="time, one score each hour (example numbers)" bn="সময়, প্রতি ঘণ্টায় একটা স্কোর (উদাহরণ সংখ্যা)" />
        </text>

        {step === 1 ? (
          <>
            {CATEGORIES.map((c, k) => (
              <Pill key={c.en} x={catX[k] ?? 400} y={300} en={c.en} bn={c.bn} tone={c.rare ? "green" : "paper"} />
            ))}
            <Pill x={400} y={362} en="compliance: rare, always in" bn="কমপ্লায়েন্স: বিরল, সবসময় আছে" tone="green" />
          </>
        ) : null}

        {step >= 3 ? (
          <>
            <path d={`M90 ${py(BASELINE)}H722`} stroke="#4f9a58" strokeWidth={2} strokeDasharray="6 6" fill="none" />
            <path d={`M90 ${py(THRESHOLD)}H722`} stroke="#d0683a" strokeWidth={2} strokeDasharray="6 6" fill="none" />
            <Pill x={160} y={287} en={`baseline ${fmt(BASELINE)}`} bn={`বেসলাইন ${fmt(BASELINE)}`} tone="green" />
            <Pill x={160} y={348} en={`threshold ${fmt(THRESHOLD)}`} bn={`সীমা ${fmt(THRESHOLD)}`} />
          </>
        ) : null}

        {updated && step >= 5 ? (
          <>
            <path d={`M${px(UPDATE_AT) - 22} 296V446`} stroke="#46413b" strokeWidth={1.5} strokeDasharray="4 5" fill="none" />
            <Pill className="dts-hop" x={px(UPDATE_AT) - 22 + 66} y={436} en="silent update" bn="নীরব আপডেট" />
          </>
        ) : null}

        {step >= 6 && realFire !== undefined ? (
          <rect x={px(realFire - windowH + 1) - 18} y={296} width={(windowH - 1) * DX + 36} height={116} rx={10} fill="#d0683a" opacity={0.14} stroke="#d0683a" strokeWidth={1.5} />
        ) : null}

        {shown > 0 ? <path d={line} fill="none" stroke="#46413b" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" /> : null}
        {pts.map((s, i) => (
          <circle key={i} cx={px(i)} cy={py(s)} r={6} fill={s < THRESHOLD && step >= 3 ? "#d0683a" : "#fffaf2"} stroke="#1d1b18" strokeWidth={2} />
        ))}

        {step === 2 ? <Pill className="dts-hop" x={px(2)} y={268} en={`canary run · ${fmt(series[3] ?? 0)}`} bn={`ক্যানারি রান · ${fmt(series[3] ?? 0)}`} /> : null}
        {noiseShown && step >= 4 ? <Pill className="dts-hop" x={px(4)} y={444} en={`one bad score · ${fmt(series[4] ?? 0)}`} bn={`একটা খারাপ স্কোর · ${fmt(series[4] ?? 0)}`} /> : null}
        {noiseShown && step >= 4 && !noiseFired ? <Pill className="dts-hop" x={px(4) + 64} y={268} en="no alert" bn="অ্যালার্ট নেই" tone="green" /> : null}

        {fired.map((i) => {
          const falseOne = isFalseAlarm(i, update);
          return (
            <g key={i}>
              <path d={`M${px(i)} 281V${py(series[i] ?? 0) - 10}`} stroke="#d0683a" strokeWidth={2} fill="none" />
              <circle cx={px(i)} cy={py(series[i] ?? 0)} r={11} fill="none" stroke="#d0683a" strokeWidth={3} />
              <Pill x={px(i)} y={268} en={falseOne ? "false alarm" : "alert fires"} bn={falseOne ? "ভুল অ্যালার্ট" : "অ্যালার্ট বাজে"} />
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={controls}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Alert window" bn="অ্যালার্ট উইন্ডো" /> · {windowH} h
          </span>
          <input
            type="range"
            min={MIN_WINDOW}
            max={MAX_WINDOW}
            step={1}
            value={windowH}
            aria-label={sliderLabel}
            aria-valuetext={`${windowH} h`}
            onChange={(e) => {
              const v = clampWindow(Number(e.target.value));
              setWindowH(v);
              onLive({ window: v, update });
            }}
          />
        </label>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={update}
          aria-label={updateLabel}
          onClick={() => {
            const next = !update;
            setUpdate(next);
            onLive({ window: windowH, update: next });
          }}
        >
          {update ? <T en="Silent update: on" bn="নীরব আপডেট: চালু" /> : <T en="Silent update: off" bn="নীরব আপডেট: বন্ধ" />}
        </button>
      </div>
    </div>
  );
}
