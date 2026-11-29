"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_SLEEP,
  DURATION_S,
  SLEEP_FROM_STEP,
  SLEEP_MAX,
  SLEEP_MIN,
  SLEEP_STEP,
  VUS,
  finishSeconds,
  fmtInt,
  fmtSleep,
  fmtTime,
  iterationsAt,
  modeAt,
  requestMsAt,
  sleepAt,
  vusAt,
} from "@/lib/visuals/k6-vus-duration-iterations";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 200 };
const SERVER = { x: 690, y: 190, w: 52 };
const STRIP = { x: 80, y: 376, w: 640, h: 30 };

/** Round to 2 decimals so Node and the browser draw the same numbers. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/** The loop of one VU: one request cell, then the sleep cell, again and again (not to scale). */
function cells(step: number, sleep: number, slow: boolean) {
  const reqW = slow ? 36 : 10;
  const sleepW = sleep > 0 ? Math.round(sleep * 80) : 0;
  const out: { x: number; w: number; kind: "request" | "sleep" }[] = [];
  let x = STRIP.x;
  const limit = step <= 0 ? 1 : 60;
  for (let i = 0; i < limit; i++) {
    if (x + reqW > STRIP.x + STRIP.w) break;
    out.push({ x, w: reqW, kind: "request" });
    x += reqW + 3;
    if (sleepW > 0 && step > 0) {
      const w = Math.min(sleepW, STRIP.x + STRIP.w - x);
      if (w < 4) break;
      out.push({ x, w, kind: "sleep" });
      x += w + 3;
    }
  }
  return out;
}

/** 10 VUs loop to a server; the sleep slider changes how many iterations fit in the time. */
export function K6VusDurationIterationsStage({ step, reduced, onLive }: StageProps) {
  const [sleepLive, setSleepLive] = useState(DEFAULT_SLEEP);
  const vus = vusAt(step);
  const sleep = sleepAt(step, sleepLive);
  const requestMs = requestMsAt(step);
  const iterations = iterationsAt(step, sleepLive);
  const mode = modeAt(step);
  const slow = step === 5;
  const sliderOn = step >= SLEEP_FROM_STEP;
  const strip = cells(step, sleep, slow);

  const label = useBn(
    `${vus} VUs loop to a server: ${fmtInt(iterations)} iterations`,
    `${vus}টি VU সার্ভারে লুপ করছে: ${fmtInt(iterations)}টি ইটারেশন`,
  );
  const group = useBn("Sleep time", "sleep-এর সময়");
  const sliderLabel = useBn("Sleep in seconds", "সেকেন্ডে sleep");
  const hint = useBn("Sleep works from step 5", "sleep ৫ নম্বর ধাপ থেকে কাজ করে");

  const a = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b = [SERVER.x - SERVER.w - 10, SERVER.y] as const;
  const path = linkPath(a, b, 0);
  const midX = r2((a[0] + b[0]) / 2);
  const midY = r2((a[1] + b[1]) / 2);
  const reqText = fmtTime(requestMs / 1000);
  const iterEn = mode === "iterations" ? `iterations · ${fmtInt(iterations)}` : step <= 1 ? `iterations · ${iterations}` : `iterations ≈ ${fmtInt(iterations)}`;
  const iterBn = mode === "iterations" ? `ইটারেশন · ${fmtInt(iterations)}` : step <= 1 ? `ইটারেশন · ${iterations}` : `ইটারেশন ≈ ${fmtInt(iterations)}`;
  const finishText = fmtTime(finishSeconds());

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active />

        <Link id="k6vdi-link" from={a} to={b} state="request" bend={0} />
        {!reduced ? <Traveller path={path} colour="#d0683a" /> : null}
        {!reduced ? <Traveller path={path} reverse colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={midX} y={r2(midY - 24)} en={`request · ${reqText}`} bn={`অনুরোধ · ${reqText}`} />
        {step >= 2 ? (
          sleep > 0 ? (
            <Pill className="dts-hop" x={midX} y={r2(midY + 28)} en={`sleep · ${fmtSleep(sleep)}`} bn={`বিরতি · ${fmtSleep(sleep)}`} />
          ) : (
            <Pill className="dts-hop" x={midX} y={r2(midY + 28)} en="no sleep" bn="বিরতি নেই" tone="green" />
          )
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en={`VUs · ${vus}`} bn={`ভিইউ · ${vus}`} tone="green" />
        {/* One slot for each possible VU: filled slots are running. */}
        {Array.from({ length: VUS }, (_, i) => (
          <circle key={i} cx={LAPTOP.x - 90 + 10 + i * 18} cy={LAPTOP.y + 128} r={6} fill={i < vus ? "#4f9a58" : "none"} stroke={i < vus ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={i < vus ? undefined : "3 3"} />
        ))}

        <IsoCube
          x={SERVER.x}
          y={SERVER.y}
          w={SERVER.w}
          tone={slow ? "yellow" : "violet"}
          icon="server"
          active
          lines={[<SvgT key="a" en="Server" bn="সার্ভার" />, <SvgT key="b" en={slow ? "slow" : "fast"} bn={slow ? "ধীর" : "দ্রুত"} />]}
        />
        <Pill className="dts-hop" x={SERVER.x} y={SERVER.y + 108} en={`requests · ${fmtInt(iterations)}`} bn={`অনুরোধ · ${fmtInt(iterations)}`} />

        {/* Top: the timer and the iteration counter. */}
        {step >= 2 ? (
          <g>
            {mode === "iterations" ? (
              <Pill className="dts-hop" x={260} y={64} en={`time to finish · ${finishText}`} bn={`শেষ হতে · ${finishText}`} tone="green" />
            ) : (
              <Pill className="dts-hop" x={260} y={64} en={`duration · ${DURATION_S} s`} bn={`সময় · ${DURATION_S} s`} />
            )}
          </g>
        ) : null}
        <Pill className="dts-hop" x={540} y={64} en={iterEn} bn={iterBn} tone="green" />

        {/* The loop of one VU. Not to scale: a 3 ms request is drawn as a small cell. */}
        <text x={STRIP.x} y={STRIP.y - 14} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="one VU, again and again (not to scale)" bn="একটা VU, বারবার (মাপমতো নয়)" />
        </text>
        <rect x={STRIP.x - 6} y={STRIP.y - 6} width={STRIP.w + 12} height={STRIP.h + 12} rx={8} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 4" />
        {strip.map((c, i) => (
          <rect
            key={i}
            x={c.x}
            y={STRIP.y}
            width={c.w}
            height={STRIP.h}
            rx={3}
            fill={c.kind === "request" ? "#d0683a" : "#e3d8c8"}
            stroke="#46413b"
            strokeWidth={c.kind === "request" ? 1 : 1.2}
          />
        ))}
        <rect x={STRIP.x} y={444} width={14} height={14} rx={3} fill="#d0683a" stroke="#46413b" strokeWidth={1} />
        <text x={STRIP.x + 22} y={456} fontSize="12" fill="#34302b">
          <SvgT en="request" bn="অনুরোধ" />
        </text>
        <rect x={STRIP.x + 120} y={444} width={14} height={14} rx={3} fill="#e3d8c8" stroke="#46413b" strokeWidth={1.2} />
        <text x={STRIP.x + 142} y={456} fontSize="12" fill="#34302b">
          <SvgT en="sleep" bn="বিরতি (sleep)" />
        </text>
        <text x={STRIP.x + STRIP.w} y={456} textAnchor="end" fontSize="12" fill="#34302b">
          <SvgT en="1 iteration = request + sleep" bn="১ ইটারেশন = অনুরোধ + sleep" />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, opacity: sliderOn ? 1 : 0.6 }} title={sliderOn ? undefined : hint}>
          <T en="Sleep" bn="বিরতি (sleep)" />
          <input
            type="range"
            min={SLEEP_MIN}
            max={SLEEP_MAX}
            step={SLEEP_STEP}
            value={sleepLive}
            disabled={!sliderOn}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSleepLive(v);
              onLive(v);
            }}
          />
          <strong>{fmtSleep(sleepLive)}</strong>
        </label>
      </div>
    </div>
  );
}
