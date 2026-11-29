"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CHUNKS_MERGED, CONFLICT, N_RESULTS, ORDER_ID, questionAt, stateAt, type Branch } from "@/lib/visuals/capstone-setup-routing";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: { en: string; bn: string } };

const AGENT = { x: 170, y: 250, w: 56 };
const NODES: Record<Branch, Place> = {
  search_docs: { x: 470, y: 105, w: 54, tone: "blue", icon: "db", face: { en: "mock RAG", bn: "RAG চেইন" } },
  check_order: { x: 640, y: 250, w: 54, tone: "yellow", icon: "server", face: { en: "mock tool", bn: "মক টুল" } },
  escalate: { x: 470, y: 395, w: 46, tone: "violet", icon: "user", face: { en: "to a human", bn: "মানুষের কাছে" } },
};
const ORDER: readonly Branch[] = ["search_docs", "check_order", "escalate"];

function anchor(from: readonly [number, number], r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}

/** Four questions go to route(); a switch keeps or clears the order_id saved in state. */
export function CapstoneSetupRoutingStage({ step, reduced, onLive }: StageProps) {
  const [keep, setKeep] = useState(true);
  const snap = stateAt(step, keep);
  const q = questionAt(step);
  const branch = snap.branch;
  const label = useBn("The agent sends a question to search_docs, check_order or escalate", "এজেন্ট একটা প্রশ্ন search_docs, check_order বা escalate-এ পাঠায়");
  const group = useBn("Memory", "স্মৃতি (memory)");
  const keepLabel = useBn("Keep order_id", "order_id রাখুন");
  const clearLabel = useBn("Clear memory", "স্মৃতি মুছুন");
  const conflict = step >= 7;
  const saved = snap.orderId !== null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.55} active={branch === null} />
        {ORDER.map((id) => (
          <Tile key={id} x={NODES[id].x} y={NODES[id].y + NODES[id].w * 0.75} w={NODES[id].w * 1.55} active={branch === id} />
        ))}

        {ORDER.map((id) => {
          const p = NODES[id];
          const a = anchor([AGENT.x, AGENT.y], AGENT.w + 12, [p.x, p.y]);
          const b = anchor([p.x, p.y], p.w + 12, [AGENT.x, AGENT.y]);
          const on = branch === id;
          const path = linkPath(a, b);
          return (
            <g key={id}>
              <Link id={`rt-link-${id}`} from={a} to={b} state={on ? "request" : "idle"} />
              {on && !reduced ? <Traveller path={path} /> : null}
            </g>
          );
        })}

        <Pill x={AGENT.x} y={140} en={q.en} bn={q.bn} tone={branch === null ? "green" : "paper"} />
        <Link id="rt-link-question" from={[AGENT.x, 160]} to={[AGENT.x, AGENT.y - AGENT.w * 1.155 - 8]} state={branch === null ? "request" : "idle"} bend={0} />
        <IsoCube x={AGENT.x} y={AGENT.y} w={AGENT.w} tone="green" icon="steps" active lines={[<SvgT key="a" en="Agent" bn="এজেন্ট" />, <SvgT key="b" en="route()" bn="route()" />]} />
        {branch ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y + AGENT.w * 1.155 + 24} en={`→ ${branch}`} bn={`→ ${branch}`} tone="green" /> : null}
        <Pill className="dts-hop" x={AGENT.x} y={AGENT.y + AGENT.w * 1.155 + 62} en={saved ? `order_id: ${ORDER_ID}` : "order_id: empty"} bn={saved ? `order_id: ${ORDER_ID}` : "order_id: খালি"} tone={saved ? "green" : "paper"} />

        {ORDER.map((id) => {
          const p = NODES[id];
          return (
            <IsoCube key={id} x={p.x} y={p.y} w={p.w} tone={p.tone} icon={p.icon} active={branch === id} dim={branch !== null && branch !== id} lines={[<SvgT key="a" en={id} bn={id} />, <SvgT key="b" en={p.face.en} bn={p.face.bn} />]} />
          );
        })}

        {step >= 2 && !conflict && branch !== "check_order" && branch !== "escalate" ? (
          <>
            <Pill className="dts-hop" x={470} y={20} en={`${CHUNKS_MERGED} chunks merged`} bn={`${CHUNKS_MERGED} চাঙ্ক মেশানো`} tone="green" />
            <Pill className="dts-hop" x={645} y={55} en={`knowledge base ×${N_RESULTS}`} bn={`জ্ঞানভান্ডার ×${N_RESULTS}`} />
            <Pill className="dts-hop" x={645} y={95} en={`product docs ×${N_RESULTS}`} bn={`প্রোডাক্ট ডক ×${N_RESULTS}`} />
            <Pill className="dts-hop" x={645} y={135} en={`FAQ ×${N_RESULTS}`} bn={`FAQ ×${N_RESULTS}`} />
          </>
        ) : null}
        {conflict ? (
          <>
            <Pill className="dts-hop" x={470} y={20} en="which one wins?" bn="কোনটা জিতবে?" />
            <Pill className="dts-hop" x={645} y={75} en={`KB: ${CONFLICT.kb}`} bn={`KB: ${CONFLICT.kb}`} />
            <Pill className="dts-hop" x={645} y={120} en={`FAQ: ${CONFLICT.faq}`} bn={`FAQ: ${CONFLICT.faq}`} />
          </>
        ) : null}

        {snap.toolCalls > 0 ? <Pill className="dts-hop" x={NODES.check_order.x} y={NODES.check_order.y + NODES.check_order.w * 1.155 + 24} en={`tool_calls: ${snap.toolCalls}`} bn={`tool_calls: ${snap.toolCalls}`} tone={branch === "check_order" ? "green" : "paper"} /> : null}
        {step >= 6 && branch === "escalate" ? <Pill className="dts-hop" x={NODES.escalate.x} y={NODES.escalate.y + NODES.escalate.w * 1.155 + 24} en="sends the chat history" bn="কথোপকথন সহ পাঠায়" tone="green" /> : null}
        {step === 5 && !keep ? <Pill className="dts-hop" x={640} y={170} en="no id kept: docs" bn="id নেই: docs" /> : null}
        {step === 5 && keep ? <Pill className="dts-hop" x={640} y={170} en="id reused" bn="id আবার ব্যবহার" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={keep} aria-label={keepLabel} onClick={() => { setKeep(true); onLive(true); }}>
          <T en="Keep order_id" bn="order_id রাখুন" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!keep} aria-label={clearLabel} onClick={() => { setKeep(false); onLive(false); }}>
          <T en="Clear memory" bn="স্মৃতি মুছুন" />
        </button>
      </div>
    </div>
  );
}
