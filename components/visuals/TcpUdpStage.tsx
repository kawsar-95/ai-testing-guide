"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_LOSS, FIRST_LIVE_STEP, HANDSHAKE, LOSS_STEP, MAX_LOSS, MIN_LOSS, PACKETS, runTcp, runUdp, tcpFatesAt, udpFatesAt } from "@/lib/visuals/tcp-udp";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";
import { SvgT } from "./iso";

type Cell = "arrived" | "lost" | "resent" | "none";

const CELL = 30;
const GAP = 4;
const LANE_X = 262;
const LANE_END = LANE_X + PACKETS * CELL + (PACKETS - 1) * GAP;
const LANE_MID = (LANE_X + LANE_END) / 2;
const LAPTOP = { x: 95, y: 255 };
const SERVER_X = 705;
const W = 52;
const TCP_Y = 150;
const UDP_Y = 370;
const NONE: readonly Cell[] = Array.from({ length: PACKETS }, () => "none" as Cell);

function Lane({ y, fates, reduced }: { y: number; fates: readonly Cell[]; reduced: boolean }) {
  return (
    <g>
      {fates.map((fate, i) => {
        const fill = fate === "arrived" ? "#cfe3b2" : fate === "resent" ? "#fcdcbd" : "#fffaf2";
        const x = LANE_X + i * (CELL + GAP);
        return (
          <g key={i}>
            {fate === "none" ? null : <rect x={x + 1.5} y={y - CELL / 2 + 2.5} width={CELL} height={CELL} rx="6" fill="#1d1b18" />}
            <rect
              x={x}
              y={y - CELL / 2}
              width={CELL}
              height={CELL}
              rx="6"
              fill={fate === "none" ? "none" : fill}
              stroke={fate === "none" ? "#c6bbac" : fate === "lost" ? "#d0683a" : "#1d1b18"}
              strokeWidth="2"
              strokeDasharray={fate === "lost" || fate === "none" ? "4 4" : undefined}
              style={reduced ? undefined : { transition: "fill 300ms ease, stroke 300ms ease" }}
            />
            <text x={x + CELL / 2} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight={700} fill="#1d1b18">
              {fate === "lost" ? "✕" : fate === "none" ? "" : i + 1}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Handshake, packets in order, loss and repair (TCP), and the gap (UDP). */
export function TcpUdpStage({ step, reduced, onLive }: StageProps) {
  const [loss, setLoss] = useState(DEFAULT_LOSS);
  const live = step >= FIRST_LIVE_STEP;
  const shown = live ? loss : DEFAULT_LOSS;
  const lossLabel = useBn("Packet loss in percent", "packet loss, শতাংশে");
  const tcp = runTcp(shown);
  const udp = runUdp(shown);
  const label1 = useBn(`TCP gets ${tcp.delivered} of ${PACKETS}, UDP gets ${udp.delivered} of ${PACKETS}`, `TCP পায় ${tcp.delivered} / ${PACKETS}, UDP পায় ${udp.delivered} / ${PACKETS}`);
  const showHandshake = step === 1;
  const showTcp = step >= 2;
  const showUdp = step >= 5;
  const tcpFates = tcpFatesAt(step, shown) as readonly Cell[];
  const udpFates = udpFatesAt(step, shown) as readonly Cell[];
  const tcpActive = (step >= 1 && step <= 4) || step === 6;
  const udpActive = step >= 5;
  const tcpDim = step !== 0 && !tcpActive;
  const udpDim = step !== 0 && !udpActive;
  const tcpLost = tcpFates.includes("lost");
  const tcpResent = tcpFates.includes("resent");
  const udpLost = udpFates.includes("lost");
  const tcpIn = linkPath([165, 225], [LANE_X - 8, TCP_Y], 0.1);
  const udpIn = linkPath([165, 285], [LANE_X - 8, UDP_Y], -0.1);

  return (
    <div>
      <svg role="img" aria-label={label1} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={SERVER_X} y={TCP_Y + W * 0.75} w={W * 1.55} active={tcpActive && step !== 6} />
        <Tile x={SERVER_X} y={UDP_Y + W * 0.75} w={W * 1.55} active={udpActive} />

        <Link id="tu-in-tcp" from={[165, 225]} to={[LANE_X - 8, TCP_Y]} state={tcpActive ? "request" : "idle"} bend={0.1} />
        <Link id="tu-out-tcp" from={[LANE_END + 8, TCP_Y]} to={[SERVER_X - W - 8, TCP_Y]} state={step >= 2 && tcpActive ? "request" : "idle"} bend={0} />
        <Link id="tu-in-udp" from={[165, 285]} to={[LANE_X - 8, UDP_Y]} state={udpActive ? "request" : "idle"} bend={-0.1} />
        <Link id="tu-out-udp" from={[LANE_END + 8, UDP_Y]} to={[SERVER_X - W - 8, UDP_Y]} state={udpActive ? "request" : "idle"} bend={0} />
        {!reduced && step >= 2 && tcpActive ? <Traveller path={tcpIn} /> : null}
        {!reduced && udpActive ? <Traveller path={udpIn} /> : null}

        {showHandshake
          ? HANDSHAKE.map((name, i) => {
              const y = TCP_Y - 40 + i * 40;
              const toServer = i !== 1;
              const a: readonly [number, number] = toServer ? [285, y] : [LANE_END - 5, y];
              const b: readonly [number, number] = toServer ? [LANE_END - 5, y] : [285, y];
              return (
                <g key={name}>
                  <Link id={`tu-hs-${i}`} from={a} to={b} state={toServer ? "request" : "response"} bend={0} />
                  {!reduced ? <Traveller path={linkPath(a, b, 0)} colour={toServer ? "#d0683a" : "#4f9a58"} /> : null}
                  <Pill x={LANE_MID} y={y} en={`${i + 1}. ${name}`} bn={`${i + 1}. ${name}`} tone={toServer ? "paper" : "green"} />
                </g>
              );
            })
          : null}

        {step === 0 ? (
          <>
            <Lane y={TCP_Y} fates={NONE} reduced={reduced} />
            <Lane y={UDP_Y} fates={NONE} reduced={reduced} />
          </>
        ) : null}
        {showTcp ? (
          <g opacity={tcpDim ? 0.5 : 1} style={reduced ? undefined : { transition: "opacity 300ms ease" }}>
            <Lane y={TCP_Y} fates={tcpFates} reduced={reduced} />
          </g>
        ) : null}
        {showUdp ? <Lane y={UDP_Y} fates={udpFates} reduced={reduced} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · client" bn="আপনি · ক্লায়েন্ট" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 105} en={`${PACKETS} packets`} bn={`${PACKETS}টি packet`} />

        <IsoCube x={SERVER_X} y={TCP_Y} w={W} tone="blue" icon="tick" active={tcpActive && step !== 6} dim={tcpDim} lines={[<SvgT key="a" en="TCP" bn="TCP" />, <SvgT key="b" en="reliable" bn="নির্ভরযোগ্য" />]} />
        <IsoCube x={SERVER_X} y={UDP_Y} w={W} tone="violet" icon="download" active={udpActive} dim={udpDim} lines={[<SvgT key="a" en="UDP" bn="UDP" />, <SvgT key="b" en="no promise" bn="গ্যারান্টি নেই" />]} />

        {step >= 2 ? <Pill className="dts-hop" x={LANE_MID} y={TCP_Y - 38} en={`TCP got ${tcp.delivered} / ${PACKETS}`} bn={`TCP পেল ${tcp.delivered} / ${PACKETS}`} tone="green" /> : null}
        {tcpLost ? <Pill className="dts-hop" x={LANE_MID} y={TCP_Y + 38} en="✕ lost" bn="✕ হারাল" /> : null}
        {tcpResent ? <Pill className="dts-hop" x={LANE_MID} y={TCP_Y + 38} en="orange: sent again" bn="কমলা: আবার পাঠানো" /> : null}
        {showUdp ? <Pill className="dts-hop" x={LANE_MID} y={UDP_Y - 38} en={`UDP got ${udp.delivered} / ${PACKETS}`} bn={`UDP পেল ${udp.delivered} / ${PACKETS}`} tone={udpLost ? "paper" : "green"} /> : null}
        {udpLost ? <Pill className="dts-hop" x={LANE_MID} y={UDP_Y + 38} en="✕ lost, not sent again" bn="✕ হারাল, আর পাঠানো হয়নি" /> : null}
      </svg>
      {live ? (
        <div className="dts-controls" role="group" aria-label={lossLabel}>
          <label className="flex w-full flex-col gap-1 text-sm">
            <span>
              <T en="Packet loss" bn="Packet loss" />: <strong>{loss}%</strong>
            </span>
            <input
              type="range"
              min={MIN_LOSS}
              max={MAX_LOSS}
              step={LOSS_STEP}
              value={loss}
              aria-label={lossLabel}
              onChange={(e) => {
                const next = Number(e.target.value);
                setLoss(next);
                onLive(next);
              }}
              className="w-full"
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
