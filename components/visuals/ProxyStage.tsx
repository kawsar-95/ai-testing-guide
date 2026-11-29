"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CLIENT_ADDRESS, addressSeen, cacheAnswers, hung, pageLoads, toMode, type Mode } from "@/lib/visuals/proxy";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type NodeId = "laptop" | "proxy" | "s1" | "s2";
type Place = { x: number; y: number; tone: Tone; w: number; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const POS: Record<Exclude<NodeId, "laptop">, Place> = {
  proxy: { icon: "globe", x: 400, y: 270, tone: "yellow", w: 62, face: [{ en: "Reverse", bn: "রিভার্স" }, { en: "proxy", bn: "প্রক্সি" }] },
  s1: { icon: "server", x: 660, y: 130, tone: "blue", w: 52, face: [{ en: "App", bn: "অ্যাপ" }, { en: "server 1", bn: "সার্ভার 1" }] },
  s2: { icon: "server", x: 680, y: 370, tone: "green", w: 52, face: [{ en: "App", bn: "অ্যাপ" }, { en: "server 2", bn: "সার্ভার 2" }] },
};
const LAPTOP = { x: 130, y: 395 };

const CENTRE = (id: NodeId): readonly [number, number] => (id === "laptop" ? [LAPTOP.x, LAPTOP.y - 20] : [POS[id].x, POS[id].y]);
/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(id: NodeId, toward: readonly [number, number]): readonly [number, number] {
  const [cx, cy] = CENTRE(id);
  const r = id === "laptop" ? 62 : POS[id].w + 10;
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((cx + (dx / len) * r) * 100) / 100, Math.round((cy + (dy / len) * r) * 100) / 100];
}

type Say = { en: string; bn: string };

/** What the student's laptop says at this step. */
function laptopNote(step: number, mode: Mode): { say: Say; green: boolean } | null {
  if (step === 0) return { say: { en: "course page", bn: "কোর্স পেজ" }, green: false };
  if (step === 2) return { say: { en: "sees only proxy", bn: "শুধু প্রক্সি দেখে" }, green: false };
  if (step === 4) return { say: { en: "same page again", bn: "আবার একই পেজ" }, green: false };
  if (step === 5) return { say: { en: "waiting…", bn: "অপেক্ষা…" }, green: false };
  if (step >= 6) return pageLoads(step, mode) ? { say: { en: "page loads", bn: "পেজ খোলে" }, green: true } : { say: { en: "504 Gateway Timeout", bn: "504 টাইমআউট" }, green: false };
  return null;
}

/** What the proxy says under its cube. */
function proxyNote(step: number, mode: Mode): { say: Say; green: boolean } | null {
  if (step === 1) return { say: { en: "picks server 1", bn: "সার্ভার 1 বাছে" }, green: false };
  if (step === 3) return { say: { en: "adds client address", bn: "ক্লায়েন্টের অ্যাড্রেস" }, green: false };
  if (cacheAnswers(step)) return { say: { en: "cache hit", bn: "ক্যাশে আছে" }, green: true };
  if (step === 5) return { say: { en: "waits…", bn: "অপেক্ষা করে…" }, green: false };
  if (step >= 6) return mode === "failover" ? { say: { en: "skips server 1", bn: "সার্ভার 1 এড়ায়" }, green: true } : { say: { en: "keeps waiting", bn: "অপেক্ষা করতে থাকে" }, green: false };
  return null;
}

/** What app server 1 says above its cube. */
function s1Note(step: number): { say: Say; green: boolean } | null {
  if (hung(step)) return { say: { en: "no answer", bn: "উত্তর নেই" }, green: false };
  const seen = addressSeen(step);
  if (!seen || cacheAnswers(step)) return null;
  return step >= 3 ? { say: { en: `client ${CLIENT_ADDRESS}`, bn: `ক্লায়েন্ট ${CLIENT_ADDRESS}` }, green: true } : { say: { en: `sees ${seen}`, bn: `দেখে ${seen}` }, green: false };
}

type LinkState = "idle" | "request" | "response" | "skipped";

/** The state of the three links (laptop-proxy, proxy-server 1, proxy-server 2) at a step. */
function linkStates(step: number, mode: Mode): readonly [LinkState, LinkState, LinkState] {
  if (step === 0) return ["request", "idle", "idle"];
  if (step === 1) return ["request", "request", "idle"];
  if (step === 2) return ["response", "response", "idle"];
  if (step === 3) return ["request", "request", "idle"];
  if (step === 4) return ["response", "skipped", "skipped"];
  if (step === 5) return ["request", "request", "idle"];
  return mode === "failover" ? ["response", "skipped", "response"] : ["response", "request", "idle"];
}

/** One student request through a reverse proxy, with a choice of what happens when server 1 hangs. */
export function ProxyStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("failover");
  const safeMode = toMode(mode);
  const label = useBn("A student request goes through a reverse proxy to two app servers", "একটা স্টুডেন্টের অনুরোধ রিভার্স প্রক্সির ভেতর দিয়ে দুটো অ্যাপ সার্ভারে যায়");
  const group = useBn("What the proxy does when server 1 hangs", "সার্ভার 1 হ্যাং করলে প্রক্সি কী করে");
  const skipLabel = useBn("Skip the hung server", "হ্যাং সার্ভার এড়ায়");
  const waitLabel = useBn("Keep waiting", "অপেক্ষা করতে থাকে");
  const states = linkStates(step, safeMode);
  const isHung = hung(step);
  const dim1 = cacheAnswers(step) || isHung;
  const dim2 = !(step >= 6 && safeMode === "failover");
  const lap = laptopNote(step, safeMode);
  const prox = proxyNote(step, safeMode);
  const n1 = s1Note(step);
  const n2 = step >= 6 && safeMode === "failover" ? { say: { en: "answers", bn: "উত্তর দেয়" }, green: true } : null;
  const activeNode: NodeId = step === 0 ? "laptop" : step === 1 || step === 4 || step === 5 || (step >= 6 && safeMode === "wait") ? "proxy" : step >= 6 ? "s2" : "s1";

  const a1 = anchor("laptop", CENTRE("proxy"));
  const b1 = anchor("proxy", CENTRE("laptop"));
  const a2 = anchor("proxy", CENTRE("s1"));
  const b2 = anchor("s1", CENTRE("proxy"));
  const a3 = anchor("proxy", CENTRE("s2"));
  const b3 = anchor("s2", CENTRE("proxy"));
  const links: readonly { id: string; a: readonly [number, number]; b: readonly [number, number]; state: LinkState }[] = [
    { id: "proxy-link-front", a: a1, b: b1, state: states[0] },
    { id: "proxy-link-s1", a: a2, b: b2, state: states[1] },
    { id: "proxy-link-s2", a: a3, b: b3, state: states[2] },
  ];
  const ids: readonly ("s1" | "s2")[] = ["s1", "s2"];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={activeNode === "laptop"} />
        {(["proxy", "s1", "s2"] as const).map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + POS[id].w * 0.75} w={POS[id].w * 1.55} active={activeNode === id} />
        ))}
        {links.map((l, i) => {
          const live = l.state === "request" || l.state === "response";
          const response = l.state === "response";
          const forward = linkPath(l.a, l.b);
          return (
            <g key={l.id}>
              <Link id={l.id} from={l.a} to={l.b} state={l.state} />
              {!reduced && live ? <Traveller path={forward} reverse={response} colour={response ? "#4f9a58" : "#d0683a"} /> : null}
              {i === 1 && step === 3 ? <Pill className="dts-hop" x={535} y={188} en="X-Forwarded-For" bn="X-Forwarded-For" /> : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={activeNode === "laptop"} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · student" bn="আপনি · স্টুডেন্ট" tone="green" />
        {lap ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 108} en={lap.say.en} bn={lap.say.bn} tone={lap.green ? "green" : "paper"} /> : null}

        <IsoCube x={POS.proxy.x} y={POS.proxy.y} w={POS.proxy.w} tone={POS.proxy.tone} icon={POS.proxy.icon} active={activeNode === "proxy"} lines={POS.proxy.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        {prox ? <Pill className="dts-hop" x={POS.proxy.x} y={POS.proxy.y + POS.proxy.w * 1.155 + 22} en={prox.say.en} bn={prox.say.bn} tone={prox.green ? "green" : "paper"} /> : null}

        {ids.map((id) => {
          const p = POS[id];
          const dim = id === "s1" ? dim1 : dim2;
          const note = id === "s1" ? n1 : n2;
          return (
            <g key={id}>
              <IsoCube x={p.x} y={p.y} w={p.w} tone={p.tone} icon={p.icon} active={activeNode === id} dim={dim} lines={p.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
              {note ? <Pill className="dts-hop" x={p.x} y={id === "s1" ? p.y - p.w * 1.155 - 18 : p.y + p.w * 1.155 + 22} en={note.say.en} bn={note.say.bn} tone={note.green ? "green" : "paper"} /> : null}
            </g>
          );
        })}
        {isHung ? (
          <g>
            <circle cx={POS.s1.x + 44} cy={POS.s1.y - 50} r={11} fill="#d0683a" stroke="#1d1b18" strokeWidth={2} />
            <path d={`M${POS.s1.x + 39} ${POS.s1.y - 55}L${POS.s1.x + 49} ${POS.s1.y - 45}M${POS.s1.x + 49} ${POS.s1.y - 55}L${POS.s1.x + 39} ${POS.s1.y - 45}`} stroke="#fffaf2" strokeWidth={2.2} strokeLinecap="round" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={safeMode === "failover"} aria-label={skipLabel} onClick={() => { setMode("failover"); onLive("failover"); }}>
          <T en="Skip the hung server" bn="হ্যাং সার্ভার এড়ায়" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={safeMode === "wait"} aria-label={waitLabel} onClick={() => { setMode("wait"); onLive("wait"); }}>
          <T en="Keep waiting" bn="অপেক্ষা করতে থাকে" />
        </button>
      </div>
    </div>
  );
}
