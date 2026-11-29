"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CLIENTS_EXAMPLE,
  DEFAULT_EVENTS,
  JITTER,
  MAX_EVENTS,
  MIN_EVENTS,
  RETRY_MAX_S,
  activeMode,
  lpAnswered,
  lpRequests,
  sseRequests,
  started,
  type Mode,
} from "@/lib/visuals/long-polling-ws-sse";
import { IsoCube, IsoDefs, IsoLaptop, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const INK = "#1d1b18";
const EDGE = "#46413b";
const REQ = "#d0683a";
const RES = "#4f9a58";
const FAINT = "#c6bbac";

const LAPTOP = { x: 105, y: 250 };
const SERVER = { x: 690, y: 250, w: 52 };
const X0 = 215;
const X1 = 610;
const L = X1 - X0;
const LANE_Y: Record<Mode, number> = { lp: 120, sse: 250, ws: 380 };
const BAR_H = 20;

const r2 = (n: number) => Math.round(n * 100) / 100;

const MODE_NAME: Record<Mode, { en: string; bn: string }> = {
  lp: { en: "Long polling", bn: "লং পোলিং" },
  sse: { en: "SSE · one-way", bn: "SSE · একমুখী" },
  ws: { en: "WebSocket · two-way", bn: "WebSocket · দ্বিমুখী" },
};

const SERVER_NOTE: readonly { en: string; bn: string }[] = [
  { en: "holds the request", bn: "অনুরোধ ধরে রাখে" },
  { en: "answers on an event", bn: "ইভেন্টে উত্তর দেয়" },
  { en: "stays open", bn: "খোলা থাকে" },
  { en: "connection closed", bn: "কানেকশন বন্ধ" },
  { en: "agrees to upgrade", bn: "আপগ্রেডে রাজি" },
  { en: "frames both ways", bn: "দুই দিকে ফ্রেম" },
  { en: "may look like DoS", bn: "DoS-এর মতো দেখায়" },
];

/** A flat bar with the same hard shadow as the cubes. */
function Bar({ x, y, w, fill, reduced, dashed = false }: { x: number; y: number; w: number; fill: string; reduced: boolean; dashed?: boolean }) {
  const style = reduced ? undefined : { transition: "fill 300ms ease" };
  return (
    <g>
      {dashed ? null : <rect x={r2(x + 2.5)} y={r2(y - BAR_H / 2 + 4)} width={r2(w)} height={BAR_H} rx={6} fill={INK} opacity={0.18} />}
      <rect x={r2(x)} y={r2(y - BAR_H / 2)} width={r2(w)} height={BAR_H} rx={6} fill={fill} stroke={dashed ? FAINT : EDGE} strokeWidth={dashed ? 1.5 : 2} strokeDasharray={dashed ? "5 6" : undefined} style={style} />
    </g>
  );
}

/** A small arrow head pointing left or right, at the end of a pipe. */
function Head({ x, y, dir, fill }: { x: number; y: number; dir: "left" | "right"; fill: string }) {
  const s = dir === "left" ? -1 : 1;
  return <polygon points={`${x},${y - 13} ${x + s * 14},${y} ${x},${y + 13}`} fill={fill} stroke={EDGE} strokeWidth={2} strokeLinejoin="round" />;
}

function LpLane({ step, events, reduced, current }: { step: number; events: number; reduced: boolean; current: boolean }) {
  const y = LANE_Y.lp;
  const count = lpRequests(step, events);
  const answered = lpAnswered(step, events);
  const gap = 4;
  const segW = (L - (count - 1) * gap) / count;
  const path = linkPath([X0, y], [X1, y], 0);
  const stat = step >= 1 ? { en: `${count} requests`, bn: `${count}টি অনুরোধ` } : { en: "1 request, held", bn: "1টি অনুরোধ, ধরা" };
  return (
    <g opacity={current ? 1 : 0.6}>
      {Array.from({ length: count }, (_, i) => (
        <Bar key={i} x={X0 + i * (segW + gap)} y={y} w={segW} fill={i < answered ? RES : REQ} reduced={reduced} />
      ))}
      {!reduced && current ? <Traveller path={path} reverse={step >= 1} colour={step >= 1 ? RES : REQ} /> : null}
      <Pill className="dts-hop" x={(X0 + X1) / 2} y={y + 36} en={stat.en} bn={stat.bn} />
    </g>
  );
}

function SseLane({ step, events, reduced, current }: { step: number; events: number; reduced: boolean; current: boolean }) {
  const y = LANE_Y.sse;
  const broken = step >= 3;
  const path = linkPath([X0, y], [X1, y], 0);
  const gapA = r2(X0 + L * 0.44);
  const gapB = r2(X0 + L * 0.56);
  const dots = Array.from({ length: events }, (_, i) => r2(X0 + ((i + 1) * L) / (events + 1)));
  return (
    <g opacity={current ? 1 : 0.6}>
      {broken ? (
        <>
          <Bar x={X0} y={y} w={gapA - X0} fill="#dff0d8" reduced={reduced} />
          <Bar x={gapB} y={y} w={X1 - gapB} fill="#fff1c4" reduced={reduced} />
          <text x={r2((gapA + gapB) / 2)} y={y + 6} textAnchor="middle" fontSize="18" fontWeight="800" fill={REQ}>
            ✗
          </text>
        </>
      ) : (
        <Bar x={X0} y={y} w={L} fill="#dff0d8" reduced={reduced} />
      )}
      {dots.map((cx, i) => (broken && cx > gapA && cx < gapB ? null : <circle key={i} cx={cx} cy={y} r={5} fill={RES} stroke={EDGE} strokeWidth={1.5} />))}
      <Head x={X0} y={y} dir="left" fill={RES} />
      {!reduced && current && !broken ? <Traveller path={path} reverse colour={RES} /> : null}
      <Pill className="dts-hop" x={(X0 + X1) / 2} y={y + 36} en={broken ? "retry · Last-Event-ID" : "1 request, stays open"} bn={broken ? "আবার · Last-Event-ID" : "1টি অনুরোধ, খোলা"} tone={broken ? "paper" : "green"} />
    </g>
  );
}

function WsLane({ step, events, reduced, current }: { step: number; events: number; reduced: boolean; current: boolean }) {
  const y = LANE_Y.ws;
  const upW = 96;
  const path = linkPath([X0, y], [X1, y], 0);
  const forward = linkPath([X0 + upW, y], [X1, y], 0);
  const both = step >= 5;
  const dots = Array.from({ length: events }, (_, i) => r2(X0 + upW + ((i + 1) * (L - upW)) / (events + 1)));
  return (
    <g opacity={current ? 1 : 0.6}>
      <Bar x={X0} y={y} w={upW - 4} fill={REQ} reduced={reduced} />
      <text x={r2(X0 + (upW - 4) / 2)} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fffaf2">
        <SvgT en="Upgrade" bn="আপগ্রেড" />
      </text>
      <Bar x={X0 + upW} y={y} w={L - upW} fill="#dff0d8" reduced={reduced} />
      {both
        ? dots.map((cx, i) => <circle key={i} cx={cx} cy={y} r={5} fill={i % 2 === 0 ? RES : REQ} stroke={EDGE} strokeWidth={1.5} />)
        : null}
      <Head x={X1} y={y} dir="right" fill={RES} />
      {both ? <Head x={X0 + upW} y={y} dir="left" fill={REQ} /> : null}
      {!reduced && current ? <Traveller path={both ? forward : path} reverse={both} colour={both ? RES : REQ} /> : null}
      {!reduced && current && both ? <Traveller path={path} colour={REQ} /> : null}
      <Pill className="dts-hop" x={(X0 + X1) / 2} y={y + 36} en={both ? "both sides send" : "101 Switching Protocols"} bn={both ? "দুই পক্ষই পাঠায়" : "101 Switching Protocols"} tone="green" />
    </g>
  );
}

/** The last step: many clients that reconnect at once, against clients that wait a random delay. */
function MassReconnect() {
  const yA = 175;
  const yB = 345;
  return (
    <g>
      {[yA, yB].map((y) => (
        <g key={y}>
          <path d={`M${X0} ${y}H${X1}`} stroke={FAINT} strokeWidth={2} strokeDasharray="5 6" fill="none" />
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={`a${i}`} cx={X0 + 10 + (i % 4) * 15} cy={yA - 8 + Math.floor(i / 4) * 16} r={6} fill={REQ} stroke={EDGE} strokeWidth={1.5} />
      ))}
      <Pill className="dts-hop" x={(X0 + X1) / 2} y={yA - 45} en="all at once · like DoS" bn="একসাথে · DoS-এর মতো" />
      {JITTER.map((f, i) => (
        <circle key={`b${i}`} cx={r2(X0 + f * L)} cy={yB} r={6} fill={RES} stroke={EDGE} strokeWidth={1.5} />
      ))}
      <text x={X0} y={yB + 28} textAnchor="middle" fontSize="11" fontWeight="700" fill="#34302b">
        <SvgT en="0 s" bn="0 s" />
      </text>
      <text x={X1} y={yB + 28} textAnchor="middle" fontSize="11" fontWeight="700" fill="#34302b">
        <SvgT en={`${RETRY_MAX_S} s, then longer`} bn={`${RETRY_MAX_S} s, তারপর বেশি`} />
      </text>
      <Pill className="dts-hop" x={(X0 + X1) / 2} y={yB - 45} en="random delay · spread out" bn="র‍্যান্ডম বিরতি · ছড়িয়ে" tone="green" />
      <path d={`M${X1 + 8} ${yA}Q${X1 + 30} ${yA + 20} 640 232`} stroke={REQ} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d={`M${X1 + 8} ${yB}Q${X1 + 30} ${yB - 20} 640 268`} stroke={RES} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** Three lanes between a client and a server: one for each way to push events. */
export function LongPollingWsSseStage({ step, reduced, onLive }: StageProps) {
  const [events, setEvents] = useState(DEFAULT_EVENTS);
  const mode = activeMode(step);
  const last = step >= 6;
  const note = SERVER_NOTE[Math.max(0, Math.min(step, SERVER_NOTE.length - 1))] ?? SERVER_NOTE[0];
  const label = useBn(
    `Long polling, SSE and WebSocket, step ${step + 1}, ${events} events, ${lpRequests(step, events)} long polling requests, ${sseRequests(step)} SSE requests`,
    `লং পোলিং, SSE ও WebSocket, ধাপ ${step + 1}, ${events}টি ইভেন্ট, ${lpRequests(step, events)}টি লং পোলিং অনুরোধ, ${sseRequests(step)}টি SSE অনুরোধ`,
  );
  const group = useBn("Events", "ইভেন্ট");
  const sliderLabel = useBn("Number of events", "ইভেন্টের সংখ্যা");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={!last} />

        {last ? (
          <MassReconnect />
        ) : (
          <>
            {(["lp", "ws"] as const).map((m) => (
              <path key={m} d={`M182 250Q${(182 + X0) / 2} ${(250 + LANE_Y[m]) / 2} ${X0 - 14} ${LANE_Y[m]}`} stroke={FAINT} strokeWidth={2} strokeDasharray="5 6" fill="none" />
            ))}
            {(["lp", "ws"] as const).map((m) => (
              <path key={`s${m}`} d={`M${X1 + 14} ${LANE_Y[m]}Q${(X1 + 636) / 2} ${(250 + LANE_Y[m]) / 2} 636 250`} stroke={FAINT} strokeWidth={2} strokeDasharray="5 6" fill="none" />
            ))}
            {(["lp", "sse", "ws"] as const).map((m) => (
              <Pill key={m} x={(X0 + X1) / 2} y={LANE_Y[m] - 36} en={MODE_NAME[m].en} bn={MODE_NAME[m].bn} tone={m === mode ? "green" : "paper"} />
            ))}
            {(["lp", "sse", "ws"] as const).map((m) => (started(m, step) ? null : <Bar key={m} x={X0} y={LANE_Y[m]} w={L} fill="none" reduced={reduced} dashed />))}
            {started("lp", step) ? <LpLane step={step} events={events} reduced={reduced} current={mode === "lp"} /> : null}
            {started("sse", step) ? <SseLane step={step} events={events} reduced={reduced} current={mode === "sse"} /> : null}
            {started("ws", step) ? <WsLane step={step} events={events} reduced={reduced} current={mode === "ws"} /> : null}
          </>
        )}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en={last ? `${CLIENTS_EXAMPLE} clients` : "you · client"} bn={last ? `${CLIENTS_EXAMPLE} ক্লায়েন্ট` : "আপনি · ক্লায়েন্ট"} tone="green" />

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone="violet" icon="server" active={!last} lines={[<SvgT key="a" en="Server" bn="সার্ভার" />]} />
        <Pill className="dts-hop" x={SERVER.x} y={SERVER.y - SERVER.w * 1.155 - 18} en={note?.en ?? ""} bn={note?.bn ?? ""} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex w-full flex-col gap-1 text-sm">
          <span>
            <T en="Events" bn="ইভেন্ট" />: <strong>{events}</strong>
          </span>
          <input
            type="range"
            min={MIN_EVENTS}
            max={MAX_EVENTS}
            step={1}
            value={events}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setEvents(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
