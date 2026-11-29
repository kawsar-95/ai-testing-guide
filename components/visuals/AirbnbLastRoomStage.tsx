"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { EXAMPLE_ROOMS, OVERBOOK_MAX_PERCENT, effectiveTx, isDoubleSale, phaseAt, sellLimit, stateOf, type Phase, type Status } from "@/lib/visuals/airbnb-last-room";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pair = { en: string; bn: string };

const A = { x: 115, y: 150 };
const B = { x: 115, y: 385 };
const SVC = { x: 380, y: 265, w: 62 };
const DB = { x: 690, y: 265, w: 62 };

const A_FROM: readonly [number, number] = [192, 160];
const A_TO: readonly [number, number] = [312, 236];
const B_FROM: readonly [number, number] = [192, 378];
const B_TO: readonly [number, number] = [312, 296];
const D_FROM: readonly [number, number] = [446, 265];
const D_TO: readonly [number, number] = [624, 265];

/** The point in the middle of a curved link, for a pill. Rounded so server and browser agree. */
function curveMid(from: readonly [number, number], to: readonly [number, number], bend: number): readonly [number, number] {
  const cx = (from[0] + to[0]) / 2 - (to[1] - from[1]) * bend;
  const cy = (from[1] + to[1]) / 2 + (to[0] - from[0]) * bend;
  return [Math.round((0.25 * from[0] + 0.5 * cx + 0.25 * to[0]) * 100) / 100, Math.round((0.25 * from[1] + 0.5 * cy + 0.25 * to[1]) * 100) / 100];
}

const STATUS: Record<Status, Pair> = {
  sees: { en: "sees 1 room", bn: "দেখে 1 রুম" },
  sent: { en: "clicks Book", bn: "Book চাপে" },
  read: { en: "reads count = 1", bn: "পড়ে count = 1" },
  locked: { en: "holds the row", bn: "সারি ধরে রাখে" },
  waits: { en: "waits", bn: "অপেক্ষা করে" },
  booked: { en: "booked", bn: "বুক হলো" },
  check: { en: "check + update", bn: "যাচাই + আপডেট" },
  soldout: { en: "sold out", bn: "বিক্রি শেষ" },
};

const DB_LINK: Partial<Record<Phase, Pair>> = {
  read: { en: "read count", bn: "count পড়া" },
  double: { en: "count - 1, twice", bn: "count - 1, দুবার" },
  locked: { en: "A: check + update", bn: "A: যাচাই + আপডেট" },
  committed: { en: "count = 0", bn: "count = 0" },
  frame: { en: "check + update", bn: "যাচাই + আপডেট" },
  refused: { en: "B reads 0", bn: "B পড়ে 0" },
};

/** A red-toned sticker for the double sale. Same shape as Pill. */
function Flag({ x, y, en, bn }: { x: number; y: number; en: string; bn: string }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  return (
    <g className="dts-hop">
      <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill="#f6d5c4" stroke="#d0683a" strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** Two users, one last room: with no transaction the room sells twice, with one the second click fails. */
export function AirbnbLastRoomStage({ step, reduced, onLive }: StageProps) {
  const [override, setOverride] = useState<boolean | null>(null);
  const tx = effectiveTx(step, override ?? undefined);
  const phase = phaseAt(step, tx);
  const state = stateOf(phase);
  const double = isDoubleSale(state);
  const policy = step >= 7;

  const label = useBn("Two users book the last room: the booking path to the database", "দুজন ব্যবহারকারী শেষ রুম বুক করছেন: ডেটাবেস পর্যন্ত বুকিংয়ের পথ");
  const group = useBn("Transaction", "ট্রানজ্যাকশন");
  const offLabel = useBn("No transaction", "ট্রানজ্যাকশন ছাড়া");
  const onLabel = useBn("One transaction", "একটা ট্রানজ্যাকশন");

  const aNow = STATUS[state.a];
  const bNow = STATUS[state.b];
  const dbLink = DB_LINK[phase];
  const sent = phase === "sent";
  const replying = phase === "double" || phase === "committed" || phase === "refused";
  const aState = phase === "see" ? "idle" : replying ? "response" : "request";
  const bState = phase === "see" || phase === "locked" || phase === "committed" ? "idle" : replying ? "response" : "request";
  const dState = phase === "see" || phase === "sent" ? "idle" : phase === "committed" || phase === "refused" ? "response" : "request";
  const aTrav = !reduced && (sent || replying);
  const bTrav = !reduced && (sent || phase === "double" || phase === "refused");
  const dTrav = !reduced && (phase === "read" || phase === "locked" || phase === "frame");
  const aMid = curveMid(A_FROM, A_TO, 0.18);
  const dMid = curveMid(D_FROM, D_TO, 0);
  const aPath = linkPath(A_FROM, A_TO);
  const bPath = linkPath(B_FROM, B_TO);
  const dPath = linkPath(D_FROM, D_TO, 0);
  const rooms = `${state.roomsLeft}`;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {tx ? <rect x={296} y={150} width={480} height={262} rx={18} fill="#fff6ea" fillOpacity={0.5} stroke="#d0683a" strokeWidth={2} strokeDasharray="7 6" /> : null}
        <Tile x={A.x} y={A.y + 28} w={104} active={phase === "see" || sent} />
        <Tile x={B.x} y={B.y + 28} w={104} active={phase === "see" || sent} />
        <Tile x={SVC.x} y={SVC.y + SVC.w * 0.75} w={SVC.w * 1.55} active={phase === "read" || sent} />
        <Tile x={DB.x} y={DB.y + DB.w * 0.75} w={DB.w * 1.55} active={phase === "double" || phase === "locked" || phase === "committed"} />

        <Link id="alr-link-a" from={A_FROM} to={A_TO} state={aState} />
        <Link id="alr-link-b" from={B_FROM} to={B_TO} state={bState} />
        <Link id="alr-link-db" from={D_FROM} to={D_TO} state={dState} bend={0} />
        {aTrav ? <Traveller path={aPath} reverse={replying} colour={replying ? "#4f9a58" : "#d0683a"} /> : null}
        {bTrav ? <Traveller path={bPath} reverse={phase !== "sent"} colour={phase !== "sent" ? "#4f9a58" : "#d0683a"} /> : null}
        {dTrav ? <Traveller path={dPath} colour="#d0683a" /> : null}
        {sent ? <Pill className="dts-hop" x={aMid[0]} y={aMid[1]} en="Book" bn="Book" /> : null}
        {dbLink ? <Pill className="dts-hop" x={dMid[0]} y={dMid[1]} en={dbLink.en} bn={dbLink.bn} /> : null}

        <IsoLaptop x={A.x} y={A.y} active={sent || phase === "locked"} />
        <IsoLaptop x={B.x} y={B.y} active={sent || phase === "refused"} />
        <Pill x={A.x} y={228} en="User A" bn="ব্যবহারকারী A" tone="green" />
        <Pill x={B.x} y={463} en="User B" bn="ব্যবহারকারী B" tone="green" />
        <Pill className="dts-hop" x={A.x} y={62} en={aNow.en} bn={aNow.bn} tone={state.a === "booked" ? "green" : "paper"} />
        <Pill className="dts-hop" x={B.x} y={295} en={bNow.en} bn={bNow.bn} tone={state.b === "booked" && !double ? "green" : "paper"} />

        <IsoCube x={SVC.x} y={SVC.y} w={SVC.w} tone="yellow" icon="server" active={phase === "read" || phase === "locked"} lines={[<SvgT key="a" en="Reservation" bn="রিজার্ভেশন" />, <SvgT key="b" en="service" bn="সার্ভিস" />]} />
        <IsoCube x={DB.x} y={DB.y} w={DB.w} tone="blue" icon="db" active={phase === "double" || phase === "committed"} lines={[<SvgT key="a" en="PostgreSQL" bn="PostgreSQL" />, <SvgT key="b" en="database" bn="ডেটাবেস" />]} />

        {tx ? <Pill x={536} y={150} en="one transaction" bn="একটা ট্রানজ্যাকশন" tone="green" /> : null}
        <Pill x={DB.x} y={363} en={`rooms left = ${rooms}`} bn={`বাকি রুম = ${rooms}`} tone={double ? "paper" : "green"} />
        {double ? <Flag x={SVC.x} y={363} en="2 bookings, 1 room" bn="2 বুকিং, 1 রুম" /> : null}
        {policy ? <Pill className="dts-hop" x={DB.x} y={176} en="5-10% overbooking" bn="5-10% ওভারবুকিং" /> : null}
        {policy ? <Pill className="dts-hop" x={DB.x} y={396} en={`${EXAMPLE_ROOMS} rooms → ≤ ${sellLimit(EXAMPLE_ROOMS, OVERBOOK_MAX_PERCENT)}`} bn={`${EXAMPLE_ROOMS} রুম → ≤ ${sellLimit(EXAMPLE_ROOMS, OVERBOOK_MAX_PERCENT)}`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!tx} aria-label={offLabel} onClick={() => { setOverride(false); onLive(false); }}>
          <T en="No transaction" bn="ট্রানজ্যাকশন ছাড়া" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={tx} aria-label={onLabel} onClick={() => { setOverride(true); onLive(true); }}>
          <T en="One transaction" bn="একটা ট্রানজ্যাকশন" />
        </button>
      </div>
    </div>
  );
}
