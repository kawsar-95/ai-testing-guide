"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { eventAt, lineClosed, ticks, waitDays, KEEP_DAYS, DEAD_S, PING_S } from "@/lib/visuals/whatsapp";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];
type Say = { en: string; bn: string };
type LinkState = "idle" | "request" | "response" | "skipped";
type LinkView = { state: LinkState; dot: boolean; reverse: boolean; say: Say | null };

type Cube = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: readonly [Say, Say] };

const A = { x: 95, y: 200 };
const SA: Cube = { x: 300, y: 200, w: 52, tone: "yellow", icon: "server", face: [{ en: "Chat", bn: "চ্যাট" }, { en: "server A", bn: "সার্ভার A" }] };
const SB: Cube = { x: 500, y: 200, w: 52, tone: "yellow", icon: "server", face: [{ en: "Chat", bn: "চ্যাট" }, { en: "server B", bn: "সার্ভার B" }] };
const PB: Cube = { x: 705, y: 200, w: 44, tone: "violet", icon: "user", face: [{ en: "Phone", bn: "ফোন" }, { en: "B", bn: "B" }] };
const RD: Cube = { x: 400, y: 390, w: 46, tone: "blue", icon: "level", face: [{ en: "Redis", bn: "Redis" }, { en: "cache", bn: "ক্যাশ" }] };
const Q: Cube = { x: 170, y: 390, w: 48, tone: "green", icon: "db", face: [{ en: "Queue", bn: "কিউ" }, { en: "+ storage", bn: "+ স্টোরেজ" }] };

const CENTRE = (c: { x: number; y: number }): Pt => [c.x, c.y];
const A_CENTRE: Pt = [A.x, A.y + 4];

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(from: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}
const edge = (c: Cube, toward: Pt) => anchor(CENTRE(c), c.w + 10, toward);
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** What each link shows at a step: its colour, whether a dot travels, and its pill. */
function view(id: "A" | "Q" | "R" | "F" | "B", step: number, online: boolean): LinkView {
  const ev = eventAt(step);
  const n = step;
  switch (id) {
    case "A":
      if (ev === "line") return { state: "request", dot: true, reverse: false, say: { en: `ping · ${PING_S} s`, bn: `পিং · ${PING_S} s` } };
      if (ev === "send") return { state: "request", dot: true, reverse: false, say: { en: "message", bn: "বার্তা" } };
      if (ev === "deliver" && online) return { state: "response", dot: true, reverse: true, say: { en: "delivered", bn: "পৌঁছেছে" } };
      if (ev === "read" && online) return { state: "response", dot: true, reverse: true, say: { en: "read receipt", bn: "পড়ার রসিদ" } };
      if (ev === "silent") return { state: "skipped", dot: false, reverse: false, say: { en: `silent ${DEAD_S} s`, bn: `চুপ ${DEAD_S} s` } };
      return { state: "response", dot: false, reverse: false, say: null };
    case "Q":
      if (n < 2) return { state: "idle", dot: false, reverse: false, say: null };
      if (ev === "queue") return { state: "request", dot: true, reverse: false, say: { en: "queue", bn: "কিউ" } };
      return { state: "response", dot: false, reverse: false, say: null };
    case "R":
      if (n < 3) return { state: "idle", dot: false, reverse: false, say: null };
      if (ev === "lookup") return { state: "request", dot: true, reverse: false, say: { en: "lookup", bn: "খোঁজা" } };
      return { state: "response", dot: false, reverse: false, say: null };
    case "F":
      if (n < 4) return { state: "idle", dot: false, reverse: false, say: null };
      if (ev === "deliver") return { state: "request", dot: true, reverse: false, say: { en: "forward", bn: "পাঠায়" } };
      if (ev === "read" && online) return { state: "response", dot: true, reverse: true, say: null };
      return { state: "response", dot: false, reverse: false, say: null };
    case "B":
      if (n < 4) return { state: "idle", dot: false, reverse: false, say: null };
      if (!online) return { state: "skipped", dot: false, reverse: false, say: { en: "push", bn: "পুশ" } };
      if (ev === "deliver") return { state: "request", dot: true, reverse: false, say: { en: "deliver", bn: "পৌঁছায়" } };
      if (ev === "read") return { state: "response", dot: true, reverse: true, say: { en: "read", bn: "পড়েছে" } };
      return { state: "response", dot: false, reverse: false, say: null };
  }
}

/** The note above or below a cube, by step. */
function noteSA(step: number): Say | null {
  const ev = eventAt(step);
  if (ev === "send") return { en: "receipt → A", bn: "A-কে রসিদ" };
  if (lineClosed(step)) return { en: "line closed", bn: "লাইন বন্ধ" };
  return null;
}
function noteSB(step: number, online: boolean): Say | null {
  if (step < 4) return null;
  return online ? { en: "delivers to B", bn: "B-কে পৌঁছায়" } : { en: "B not connected", bn: "B সংযুক্ত নয়" };
}
function noteQ(step: number, online: boolean): Say | null {
  if (step < 2) return null;
  if (step >= 5 && !online) return { en: `waits ≤ ${KEEP_DAYS} days`, bn: `অপেক্ষা ≤ ${KEEP_DAYS} দিন` };
  if (step >= 4 && online) return { en: "leaves after delivery", bn: "পৌঁছানোর পর সরে যায়" };
  return { en: "queue → storage", bn: "কিউ → স্টোরেজ" };
}
function noteRedis(step: number): Say | null {
  return step >= 3 ? { en: "B is on chat server B", bn: "B আছে চ্যাট সার্ভার B-তে" } : null;
}
function tickSay(count: number): Say | null {
  if (count === 1) return { en: "1 tick · sent", bn: "1 টিক · পাঠানো" };
  if (count === 2) return { en: "2 ticks · delivered", bn: "2 টিক · পৌঁছেছে" };
  if (count >= 3) return { en: "3 ticks · read", bn: "3 টিক · পড়া" };
  return null;
}

/** One message from A to B, with B online or offline. */
export function WhatsappStage({ step, reduced, onLive }: StageProps) {
  const [online, setOnline] = useState(true);
  const ev = eventAt(step);
  const tickCount = ticks(step, online);
  const days = waitDays(online);

  const label = useBn(
    `One message from A to B: step ${step + 1}, ${tickCount} ticks, B ${online ? "online" : "offline"}`,
    `A থেকে B-কে একটা বার্তা: ধাপ ${step + 1}, ${tickCount}টি টিক, B ${online ? "অনলাইন" : "অফলাইন"}`,
  );
  const group = useBn("Receiver B", "প্রাপক B");
  const onlineLabel = useBn("B online", "B অনলাইন");
  const offlineLabel = useBn("B offline", "B অফলাইন");

  // Where the links run.
  const aSA: Pt = anchor(A_CENTRE, 82, CENTRE(SA));
  const saA: Pt = edge(SA, A_CENTRE);
  const saQ: Pt = edge(SA, CENTRE(Q));
  const qSA: Pt = edge(Q, CENTRE(SA));
  const saR: Pt = edge(SA, CENTRE(RD));
  const rSA: Pt = edge(RD, CENTRE(SA));
  const saSB: Pt = edge(SA, CENTRE(SB));
  const sbSA: Pt = edge(SB, CENTRE(SA));
  const sbPB: Pt = edge(SB, CENTRE(PB));
  const pbSB: Pt = edge(PB, CENTRE(SB));

  const links = [
    { id: "A" as const, a: aSA, b: saA, bend: 0, pill: [(aSA[0] + saA[0]) / 2, 150] as Pt },
    { id: "Q" as const, a: saQ, b: qSA, bend: 0, pill: mid(saQ, qSA) },
    { id: "R" as const, a: saR, b: rSA, bend: 0, pill: mid(saR, rSA) },
    { id: "F" as const, a: saSB, b: sbSA, bend: 0, pill: [(saSB[0] + sbSA[0]) / 2, 150] as Pt },
    { id: "B" as const, a: sbPB, b: pbSB, bend: 0, pill: [(sbPB[0] + pbSB[0]) / 2, 150] as Pt },
  ];

  const activeA = ev === "line" || ev === "send" || ev === "silent";
  const activeSA = activeA;
  const activeQ = ev === "queue" || (ev === "read" && !online);
  const activeR = ev === "lookup";
  const activeSB = ev === "deliver";
  const activePB = (ev === "deliver" || ev === "read") && online;

  const tick = tickSay(tickCount);
  const nSA = noteSA(step);
  const nSB = noteSB(step, online);
  const nQ = noteQ(step, online);
  const nR = noteRedis(step);
  const cubeLines = (c: Cube) => c.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />);
  const top = (c: Cube) => c.y - c.w * 1.155 - 18;
  const bottom = (c: Cube) => c.y + c.w * 1.155 + 22;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={A.x} y={A.y + 28} w={104} active={activeA} />
        {[SA, SB, PB, RD, Q].map((c, i) => {
          const on = [activeSA, activeSB, activePB, activeR, activeQ][i];
          return <Tile key={i} x={c.x} y={c.y + c.w * 0.75} w={c.w * 1.55} active={on} />;
        })}

        {links.map((l) => {
          const v = view(l.id, step, online);
          const path = linkPath(l.a, l.b, l.bend);
          return (
            <g key={l.id}>
              <Link id={`wa-link-${l.id}`} from={l.a} to={l.b} state={v.state} bend={l.bend} />
              {!reduced && v.dot ? <Traveller path={path} reverse={v.reverse} colour={v.reverse ? "#4f9a58" : "#d0683a"} /> : null}
              {v.say ? <Pill className="dts-hop" x={l.pill[0]} y={l.pill[1]} en={v.say.en} bn={v.say.bn} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={A.x} y={A.y} active={activeA} />
        <Pill x={A.x} y={A.y + 78} en="Phone A" bn="ফোন A" tone="green" />
        {tick ? <Pill className="dts-hop" x={A.x} y={112} en={tick.en} bn={tick.bn} tone={tickCount >= 3 ? "green" : "paper"} /> : null}

        <IsoCube x={SA.x} y={SA.y} w={SA.w} tone={SA.tone} icon={SA.icon} active={activeSA} lines={cubeLines(SA)} />
        {nSA ? <Pill className="dts-hop" x={SA.x} y={top(SA)} en={nSA.en} bn={nSA.bn} tone={eventAt(step) === "send" ? "green" : "paper"} /> : null}

        <IsoCube x={SB.x} y={SB.y} w={SB.w} tone={SB.tone} icon={SB.icon} active={activeSB} dim={step < 3} lines={cubeLines(SB)} />
        {nSB ? <Pill className="dts-hop" x={SB.x} y={top(SB)} en={nSB.en} bn={nSB.bn} /> : null}

        <IsoCube x={PB.x} y={PB.y} w={PB.w} tone={PB.tone} icon={PB.icon} active={activePB} dim={!online} lines={cubeLines(PB)} />
        <Pill x={PB.x} y={bottom(PB)} en={online ? "B online" : "B offline"} bn={online ? "B অনলাইন" : "B অফলাইন"} tone={online ? "green" : "paper"} />
        {!online && step >= 4 ? <Pill className="dts-hop" x={PB.x} y={bottom(PB) + 32} en="push: APNs / FCM" bn="পুশ: APNs / FCM" /> : null}

        <IsoCube x={RD.x} y={RD.y} w={RD.w} tone={RD.tone} icon={RD.icon} active={activeR} dim={step < 3} lines={cubeLines(RD)} />
        {nR ? <Pill className="dts-hop" x={RD.x} y={bottom(RD)} en={nR.en} bn={nR.bn} tone="green" /> : null}

        <IsoCube x={Q.x} y={Q.y} w={Q.w} tone={Q.tone} icon={Q.icon} active={activeQ} dim={step < 2} lines={cubeLines(Q)} />
        {nQ ? <Pill className="dts-hop" x={Q.x} y={bottom(Q)} en={nQ.en} bn={nQ.bn} tone={days > 0 && step >= 5 ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={online} aria-label={onlineLabel} onClick={() => { setOnline(true); onLive(true); }}>
          <T en="B online" bn="B অনলাইন" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!online} aria-label={offlineLabel} onClick={() => { setOnline(false); onLive(false); }}>
          <T en="B offline" bn="B অফলাইন" />
        </button>
      </div>
    </div>
  );
}
