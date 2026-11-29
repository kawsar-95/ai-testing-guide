"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_MULT, LIMIT, MAX_MULT, MAX_REQ, PER_POD, sceneFor } from "@/lib/visuals/ai-infrastructure";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 80, y: 215 };
const PODS = { x: 345, y: 235 };
const API = { x: 672, y: 210, w: 48 };
const QUEUE = { x: 548, y: 372, w: 34 };
const BAR = { x: 752, w: 18, bottom: 340, top: 100 };
const PX = (BAR.bottom - BAR.top) / MAX_REQ;

/** The 12 spots for Pods on the platform, in drawing order (back to front). */
const CELLS: readonly { x: number; y: number }[] = (() => {
  const all: { c: number; r: number }[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) all.push({ c, r });
  all.sort((a, b) => a.c + a.r - (b.c + b.r) || a.r - b.r);
  return all.map(({ c, r }) => ({ x: PODS.x - 18 + (c - r) * 36, y: PODS.y - 50 + (c + r) * 18 }));
})();

/** The Pods, the shared limit of the model API, and a slider for the traffic. */
export function AiInfrastructureStage({ step, reduced, onLive }: StageProps) {
  const [mult, setMult] = useState(DEFAULT_MULT);
  const s = sceneFor(step, mult);
  const queueOn = step >= 6;
  const waiting = step === 2 || step === 3;
  const showOver = step >= 4 && s.over > 0 && !queueOn;

  const label = useBn(
    `${s.pods} Pods send ${s.sending} requests a minute to an API with a limit of ${LIMIT}`,
    `${s.pods}টি Pod মিনিটে ${s.sending} অনুরোধ পাঠায় এমন API-তে, যার সীমা ${LIMIT}`,
  );
  const group = useBn("Traffic", "ট্রাফিক");
  const sliderLabel = useBn("Traffic multiplier", "ট্রাফিক গুণক");

  const a1 = [LAPTOP.x + 82, LAPTOP.y + 4] as const;
  const b1 = [PODS.x - 105, PODS.y - 4] as const;
  const a2 = [PODS.x + 135, PODS.y - 10] as const;
  const b2 = [API.x - API.w - 10, API.y] as const;
  const aQ = [PODS.x + 100, PODS.y + 80] as const;
  const bQ = [QUEUE.x - QUEUE.w - 8, QUEUE.y] as const;
  const aR = [QUEUE.x + QUEUE.w + 6, QUEUE.y - 8] as const;
  const bR = [API.x - 24, API.y + API.w * 1.155 + 12] as const;
  const p1 = linkPath(a1, b1, 0);
  const p2 = linkPath(a2, b2, 0);
  const pQ = linkPath(aQ, bQ, 0);
  const pR = linkPath(aR, bR, 0);
  const mid2: readonly [number, number] = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2 - 30];

  const acceptedH = s.accepted * PX;
  const overH = showOver ? s.over * PX : 0;
  const limitY = BAR.bottom - LIMIT * PX;

  const statusEn = waiting ? "probe: not ready" : step === 4 ? "probes pass" : "";
  const statusBn = waiting ? "প্রোব: তৈরি নয়" : step === 4 ? "প্রোব পাস" : "";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={96} active />
        <Tile x={PODS.x} y={PODS.y} w={130} active={step >= 2} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={s.accepted > 0} />
        {queueOn ? <Tile x={QUEUE.x} y={QUEUE.y + QUEUE.w * 0.75} w={QUEUE.w * 1.55} active /> : null}

        <Link id="ai-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="ai-link-api" from={a2} to={b2} state={queueOn ? "skipped" : s.over > 0 && step >= 5 ? "request" : "response"} bend={0} />
        {queueOn ? <Link id="ai-link-queue" from={aQ} to={bQ} state="request" bend={0} /> : null}
        {queueOn ? <Link id="ai-link-retry" from={aR} to={bR} state="response" bend={0} /> : null}
        {!reduced ? <Traveller path={p1} colour="#d0683a" /> : null}
        {!reduced && !queueOn ? <Traveller path={p2} colour={s.over > 0 && step >= 5 ? "#d0683a" : "#4f9a58"} /> : null}
        {!reduced && queueOn ? <Traveller path={pQ} colour="#d0683a" /> : null}
        {!reduced && queueOn ? <Traveller path={pR} colour="#4f9a58" /> : null}
        {!queueOn ? <Pill className="dts-hop" x={mid2[0]} y={mid2[1]} en={`${s.sending} / min`} bn={`${s.sending} / min`} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="web app" bn="ওয়েব অ্যাপ" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x} y={110} en={`traffic ×${s.mult}`} bn={`ট্রাফিক ×${s.mult}`} />

        {CELLS.map((cell, k) => {
          if (k >= s.pods) return null;
          const ready = k < s.ready;
          return <IsoCube key={k} x={cell.x} y={cell.y} w={15} tone={ready ? "blue" : "yellow"} dim={!ready} active={ready && step >= 4 && k >= 3} lines={[]} />;
        })}
        <Pill className="dts-hop" x={PODS.x} y={140} en={`Pods · ${s.pods}`} bn={`Pod · ${s.pods}`} tone="green" />
        <Pill x={PODS.x} y={328} en="assistant Pods" bn="assistant Pod" />
        {statusEn ? <Pill className="dts-hop" x={PODS.x} y={362} en={statusEn} bn={statusBn} tone={waiting ? "paper" : "green"} /> : null}

        <IsoCube x={API.x} y={API.y} w={API.w} tone="violet" icon="globe" active lines={[<SvgT key="a" en="Claude" bn="Claude" />, <SvgT key="b" en="API" bn="API" />]} />
        <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en={`accepts ${s.accepted}`} bn={`নেয় ${s.accepted}`} tone="green" />

        {queueOn ? (
          <>
            <IsoCube x={QUEUE.x} y={QUEUE.y} w={QUEUE.w} tone="yellow" active lines={[<SvgT key="q" en="Queue" bn="কিউ" />]} />
            <Pill className="dts-hop" x={QUEUE.x} y={QUEUE.y + 62} en={`waiting · ${s.queued}`} bn={`অপেক্ষায় · ${s.queued}`} />
            <Pill className="dts-hop" x={QUEUE.x} y={QUEUE.y + 94} en="retry-after" bn="retry-after" />
          </>
        ) : null}

        {/* The shared limit of the model API: a bar that does not grow with the Pods. */}
        <rect x={BAR.x} y={BAR.top} width={BAR.w} height={BAR.bottom - BAR.top} rx={4} fill="#fffaf2" stroke="#46413b" strokeWidth={1.5} />
        <rect x={BAR.x} y={BAR.bottom - acceptedH} width={BAR.w} height={acceptedH} rx={3} fill="#4f9a58" />
        {overH > 0 ? <rect x={BAR.x} y={BAR.bottom - acceptedH - overH} width={BAR.w} height={overH} rx={3} fill={step >= 5 ? "#c0392b" : "#d0683a"} /> : null}
        <line x1={BAR.x - 8} x2={BAR.x + BAR.w + 8} y1={limitY} y2={limitY} stroke="#1d1b18" strokeWidth={2.5} strokeDasharray="5 3" />
        <Pill x={745} y={BAR.bottom + 26} en={`limit ${LIMIT}`} bn={`সীমা ${LIMIT}`} />
        {showOver ? <Pill className="dts-hop" x={745} y={BAR.top - 22} en={step >= 5 ? `429 · ${s.over}` : `over · ${s.over}`} bn={step >= 5 ? `429 · ${s.over}` : `ওপরে · ${s.over}`} /> : null}
        {step >= 5 && s.over === 0 && !queueOn ? <Pill className="dts-hop" x={745} y={BAR.top - 22} en="no 429" bn="429 নেই" tone="green" /> : null}

        <text x={400} y={470} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en={`example numbers: ${PER_POD} / min for each Pod, limit ${LIMIT} / min`} bn={`উদাহরণ সংখ্যা: প্রতি Pod ${PER_POD} / min, সীমা ${LIMIT} / min`} />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label htmlFor="ai-infra-traffic" className="m-0 text-sm">
          <T en="Traffic" bn="ট্রাফিক" />: <strong>×{mult}</strong>
        </label>
        <input
          id="ai-infra-traffic"
          type="range"
          min={1}
          max={MAX_MULT}
          step={1}
          value={mult}
          aria-label={sliderLabel}
          onChange={(e) => {
            const next = Number(e.target.value);
            setMult(next);
            onLive(next);
          }}
        />
      </div>
    </div>
  );
}
