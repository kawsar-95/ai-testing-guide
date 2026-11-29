"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ORDER_ID, RETRY_CAP, TOOL_USE_ID, flowOf, idChecked, linkState, reply, resultText, retriesAt, toolResult } from "@/lib/visuals/harness-tool-calling";
import type { IconName } from "./icons";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Id = "model" | "harness" | "tool";
type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: readonly { en: string; bn: string }[] };

const POS: Record<Id, Place> = {
  model: { x: 120, y: 230, w: 54, tone: "violet", icon: "globe", face: [{ en: "Model", bn: "মডেল" }] },
  harness: { x: 400, y: 335, w: 58, tone: "yellow", icon: "server", face: [{ en: "Harness", bn: "Harness" }, { en: "your code", bn: "আপনার কোড" }] },
  tool: { x: 680, y: 230, w: 54, tone: "green", icon: "db", face: [{ en: "get_order", bn: "get_order" }, { en: "tool", bn: "টুল" }] },
};
const IDS: readonly Id[] = ["model", "harness", "tool"];

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(id: Id, toward: Id): readonly [number, number] {
  const a = POS[id];
  const b = POS[toward];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = a.w + 10;
  return [Math.round((a.x + (dx / len) * r) * 100) / 100, Math.round((a.y + (dy / len) * r) * 100) / 100];
}

function midOf(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [Math.round(((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09 - 20) * 100) / 100];
}

type Note = { id: string; x: number; y: number; en: string; bn: string; green?: boolean };

/** The tool calling flow: a request from the model, checked and run by the harness, and the result back. */
export function HarnessToolCallingStage({ step, reduced, onLive }: StageProps) {
  const [ok, setOk] = useState(true);
  const label = useBn("A get_order tool call between the model, the harness and the tool", "মডেল, harness আর টুলের মধ্যে একটা get_order টুল কল");
  const group = useBn("Tool result", "টুলের ফলাফল");
  const succeeds = useBn("Tool succeeds", "টুল সফল");
  const fails = useBn("Tool fails", "টুল ব্যর্থ");

  const retries = retriesAt(step, ok);
  const result = toolResult(ok);
  const said = reply(step, ok);
  const failed = !ok && step >= 4;

  const aMH = anchor("model", "harness");
  const bMH = anchor("harness", "model");
  const aHT = anchor("harness", "tool");
  const bHT = anchor("tool", "harness");
  const midMH = midOf(aMH, bMH);
  const midHT = midOf(aHT, bHT);

  const stateMH = linkState(1, step, ok);
  const stateHT = linkState(2, step, ok);
  const flowMH = flowOf(1, step, ok);
  const flowHT = flowOf(2, step, ok);

  const m = POS.model;
  const h = POS.harness;
  const t = POS.tool;
  const up = (p: Place) => Math.round((p.y - p.w * 1.155 - 18) * 100) / 100;
  const down = (p: Place) => Math.round((p.y + p.w * 1.155 + 22) * 100) / 100;

  const notes: Note[] = [];
  if (step === 0) {
    notes.push({ id: "t0a", x: t.x, y: down(t), en: "name · description", bn: "নাম · description" });
    notes.push({ id: "t0b", x: t.x, y: down(t) + 32, en: "+ input_schema", bn: "+ input_schema" });
    notes.push({ id: "h0", x: h.x, y: up(h), en: "your app runs tools", bn: "অ্যাপ টুল চালায়" });
  }
  if (step === 1) {
    notes.push({ id: "m1a", x: m.x, y: up(m), en: "reads description", bn: "description পড়ে" });
    notes.push({ id: "m1b", x: m.x, y: down(m), en: "Where is my order?", bn: "আমার অর্ডার কোথায়?" });
  }
  if (step >= 2 && step <= 4) notes.push({ id: "m2a", x: m.x, y: up(m), en: "stop_reason: tool_use", bn: "থামার কারণ: tool_use" });
  if (step >= 5) notes.push({ id: "m5a", x: m.x, y: up(m), en: resultText(ok), bn: resultText(ok), green: ok });
  if (step >= 2 && step <= 5) notes.push({ id: "m2b", x: m.x, y: down(m), en: `id: ${TOOL_USE_ID}`, bn: `আইডি: ${TOOL_USE_ID}`, green: idChecked(step) });
  if (said) notes.push({ id: "m6", x: m.x, y: down(m), en: said, bn: ok ? "অর্ডার পৌঁছে গেছে" : step === 6 ? "আবার get_order চায়" : "ব্যবহারকারীকে জানায়", green: ok });
  if (step === 3) notes.push({ id: "h3a", x: h.x, y: up(h), en: "validate input", bn: "ইনপুট যাচাই" });
  if (step === 4) notes.push({ id: "h4a", x: h.x, y: up(h), en: "runs the call", bn: "কল চালায়" });
  if (step === 3 || step === 4) notes.push({ id: "h3b", x: h.x, y: down(h), en: `order_id: ${ORDER_ID}`, bn: `order_id: ${ORDER_ID}` });
  if (step >= 5) notes.push({ id: "h5", x: h.x, y: down(h), en: `tool_use_id: ${TOOL_USE_ID}`, bn: `tool_use_id: ${TOOL_USE_ID}`, green: true });
  if (step >= 6) notes.push({ id: "h6", x: h.x, y: down(h) + 32, en: `retries: ${retries} / ${RETRY_CAP}`, bn: `আবার চেষ্টা: ${retries} / ${RETRY_CAP}` });
  if (step >= 4) notes.push({ id: "t4", x: t.x, y: up(t), en: result.content, bn: ok ? "delivered" : "500 error", green: ok });

  const linkPillMH = step >= 5 && !(step === 6 && !ok) ? { en: "tool_result", bn: "tool_result" } : step === 6 && !ok ? { en: "tool_use (retry)", bn: "tool_use (আবার)" } : step >= 2 ? { en: "tool_use", bn: "tool_use" } : null;
  const linkPillHT = step === 3 ? { en: "input ok", bn: "ইনপুট ঠিক" } : step === 4 ? { en: `get_order(${ORDER_ID})`, bn: `get_order(${ORDER_ID})` } : null;

  const pathMH = linkPath(aMH, bMH);
  const pathHT = linkPath(aHT, bHT);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        {IDS.map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + POS[id].w * 0.75} w={POS[id].w * 1.55} active={(id === "model" && (step === 1 || step === 2 || step === 6)) || (id === "harness" && (step === 3 || step === 5)) || (id === "tool" && step === 4)} />
        ))}

        <Link id="htc-link-mh" from={aMH} to={bMH} state={stateMH} />
        <Link id="htc-link-ht" from={aHT} to={bHT} state={stateHT} />
        {!reduced && flowMH ? <Traveller path={pathMH} reverse={flowMH === "rev"} colour={flowMH === "rev" ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && flowHT ? <Traveller path={pathHT} reverse={flowHT === "rev"} colour={flowHT === "rev" ? "#4f9a58" : "#d0683a"} /> : null}

        {IDS.map((id) => {
          const p = POS[id];
          const active = (id === "model" && (step === 1 || step === 2 || step === 6)) || (id === "harness" && (step === 3 || step === 5)) || (id === "tool" && step === 4);
          const dim = id === "tool" && step >= 1 && step < 4;
          return <IsoCube key={id} x={p.x} y={p.y} w={p.w} tone={p.tone} icon={p.icon} active={active} dim={dim} lines={p.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />;
        })}

        {failed ? (
          <g>
            <circle cx={t.x + t.w} cy={t.y - t.w * 0.58 - 8} r="12" fill="#b8402a" stroke="#1d1b18" strokeWidth="2" />
            <path d={`M${t.x + t.w - 5} ${t.y - t.w * 0.58 - 13}L${t.x + t.w + 5} ${t.y - t.w * 0.58 - 3}M${t.x + t.w + 5} ${t.y - t.w * 0.58 - 13}L${t.x + t.w - 5} ${t.y - t.w * 0.58 - 3}`} stroke="#fffaf2" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : null}
        {ok && step >= 5 ? <Glyph name="tick" x={t.x + t.w} y={t.y - t.w * 0.58 - 8} size={22} colour="#4f9a58" /> : null}

        {linkPillMH ? <Pill className="dts-hop" x={midMH[0]} y={midMH[1]} en={linkPillMH.en} bn={linkPillMH.bn} /> : null}
        {linkPillHT ? <Pill className="dts-hop" x={midHT[0] + 6} y={midHT[1]} en={linkPillHT.en} bn={linkPillHT.bn} /> : null}
        {notes.map((n) => (
          <Pill key={n.id} className="dts-hop" x={n.x} y={n.y} en={n.en} bn={n.bn} tone={n.green ? "green" : "paper"} />
        ))}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={ok} aria-label={succeeds} onClick={() => { setOk(true); onLive(true); }}>
          <T en="Tool succeeds" bn="টুল সফল" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!ok} aria-label={fails} onClick={() => { setOk(false); onLive(false); }}>
          <T en="Tool fails" bn="টুল ব্যর্থ" />
        </button>
      </div>
    </div>
  );
}
