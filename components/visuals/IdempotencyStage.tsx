"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { LAST_STEP, chargeCount, sceneFor } from "@/lib/visuals/idempotency";
import type { Message } from "@/lib/visuals/idempotency";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 95, y: 200 };
const API = { x: 410, y: 190, w: 58 };
const DB = { x: 710, y: 190, w: 50 };
const REQ_Y = 172;
const REPLY_Y = 226;

/** The Bangla of a message label. The numbers and the key come from the rules file. */
function bnLabel(label: string): string {
  if (label.startsWith("pay ")) return `পেমেন্ট ${label.slice(4)}`;
  if (label.startsWith("retry ")) return `রিট্রাই ${label.slice(6)}`;
  if (label === "charge") return "চার্জ";
  if (label === "reply lost") return "উত্তর হারাল";
  if (label === "ok") return "ঠিক আছে";
  if (label === "saved reply") return "সংরক্ষিত উত্তর";
  if (label === "error") return "ত্রুটি";
  return label;
}

type LinkState = "idle" | "request" | "response" | "skipped";

function stateOf(m: Message | undefined): LinkState {
  if (!m) return "idle";
  if (m.kind === "lost") return "skipped";
  if (m.kind === "good") return "response";
  if (m.from === "api" && m.to === "client" && m.kind === "plain") return "response";
  return "request";
}

/** Client, payment API, and the charges in the database. */
export function IdempotencyStage({ step, reduced, onLive }: StageProps) {
  const [useKey, setUseKey] = useState(false);
  const keyOn = useKey || step === LAST_STEP;
  const scene = sceneFor(step, useKey);
  const charges = scene.server.charges;
  const count = chargeCount(scene);
  const transition = reduced ? undefined : "fill 300ms ease, stroke 300ms ease";

  // Only the messages of the current round (from the last request of the client) are live.
  let roundStart = 0;
  scene.messages.forEach((m, i) => {
    if (m.from === "client" && m.to === "api") roundStart = i;
  });
  const live = scene.messages.slice(roundStart);
  const last = (from: Message["from"], to: Message["to"]) => [...live].reverse().find((m) => m.from === from && m.to === to);
  const req = last("client", "api");
  const toDb = last("api", "db");
  const reply = last("api", "client");
  const reqState = stateOf(req);
  const dbState = stateOf(toDb);
  const replyState = stateOf(reply);
  const latest = live[live.length - 1];

  const label = useBn(
    `Client, payment API, and database. ${count} ${count === 1 ? "charge" : "charges"} in the database.`,
    `ক্লায়েন্ট, পেমেন্ট API আর ডাটাবেস। ডাটাবেসে ${count}টি চার্জ।`,
  );
  const group = useBn("Idempotency key", "Idempotency key");
  const keyLabel = useBn("Idempotency key", "Idempotency key");

  const a1 = [LAPTOP.x + 95, REQ_Y] as const;
  const b1 = [API.x - API.w - 10, REQ_Y] as const;
  const a2 = [API.x - API.w - 10, REPLY_Y] as const;
  const b2 = [LAPTOP.x + 95, REPLY_Y] as const;
  const a3 = [API.x + API.w + 10, API.y] as const;
  const b3 = [DB.x - DB.w - 10, DB.y] as const;
  const midX1 = (a1[0] + b1[0]) / 2;
  const midX3 = (a3[0] + b3[0]) / 2;

  const travel =
    latest && latest.kind !== "lost"
      ? latest.from === "client"
        ? { path: linkPath(a1, b1, 0), colour: "#d0683a" }
        : latest.to === "db"
          ? { path: linkPath(a3, b3, 0), colour: latest.kind === "bad" ? "#a8503a" : "#d0683a" }
          : { path: linkPath(a2, b2, 0), colour: latest.kind === "bad" ? "#a8503a" : "#4f9a58" }
      : null;

  const outcomeText =
    scene.outcome === "charged"
      ? { en: "new charge", bn: "নতুন চার্জ" }
      : scene.outcome === "replayed"
        ? { en: "same key: saved reply", bn: "একই key: সংরক্ষিত উত্তর" }
        : scene.outcome === "rejected"
          ? { en: "same key, other data", bn: "একই key, ভিন্ন data" }
          : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={!!toDb || !!reply || !!req} />
        <Tile x={DB.x} y={DB.y + DB.w * 0.75} w={DB.w * 1.55} active={charges.length > 0} />

        <Link id="id-link-req" from={a1} to={b1} state={reqState} bend={0} />
        <Link id="id-link-db" from={a3} to={b3} state={dbState} bend={0} />
        <Link id="id-link-reply" from={a2} to={b2} state={replyState} bend={0} />
        {!reduced && travel ? <Traveller path={travel.path} colour={travel.colour} /> : null}

        {req ? <Pill className="dts-hop" x={midX1} y={REQ_Y - 24} en={req.label} bn={bnLabel(req.label)} /> : null}
        {toDb ? <Pill className="dts-hop" x={midX3} y={API.y - 24} en={toDb.label} bn={bnLabel(toDb.label)} tone={toDb.kind === "bad" ? "paper" : "green"} /> : null}
        {reply ? <Pill className="dts-hop" x={midX1} y={REPLY_Y + 26} en={reply.label} bn={bnLabel(reply.label)} tone={reply.kind === "good" ? "green" : "paper"} /> : null}
        {reply && reply.kind === "lost" ? (
          <text x={midX1} y={REPLY_Y + 6} textAnchor="middle" fontSize="18" fontWeight="800" fill="#d0683a">
            ✕
          </text>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="client" bn="ক্লায়েন্ট" tone="green" />

        <IsoCube x={API.x} y={API.y} w={API.w} tone="blue" icon="server" active lines={[<SvgT key="a" en="Payment" bn="পেমেন্ট" />, <SvgT key="b" en="API" bn="API" />]} />
        <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en={keyOn ? "key: on" : "key: off"} bn={keyOn ? "key: চালু" : "key: বন্ধ"} tone={keyOn ? "green" : "paper"} />
        {outcomeText ? <Pill className="dts-hop" x={API.x} y={API.y + 120} en={outcomeText.en} bn={outcomeText.bn} tone={scene.outcome === "charged" ? "paper" : "green"} /> : null}

        <IsoCube x={DB.x} y={DB.y} w={DB.w} tone="violet" icon="db" active={charges.length > 0} lines={[<SvgT key="a" en="Database" bn="ডাটাবেস" />]} />
        {charges.map((c, i) => (
          <g key={i}>
            <rect x={DB.x - 62} y={296 + i * 40} width="124" height="30" rx="8" fill={c.duplicate ? "#f3c9bb" : "#cfe3b2"} stroke="#1d1b18" strokeWidth="2" style={{ transition }} />
            <text x={DB.x} y={316 + i * 40} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={`${c.duplicate ? "duplicate " : ""}charge ${c.amount}`} bn={`${c.duplicate ? "ডুপ্লিকেট " : ""}চার্জ ${c.amount}`} />
            </text>
          </g>
        ))}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={keyOn}
          aria-label={keyLabel}
          disabled={step === LAST_STEP}
          onClick={() => {
            onLive(!useKey);
            setUseKey(!useKey);
          }}
        >
          <T en={keyOn ? "Idempotency key: on" : "Idempotency key: off"} bn={keyOn ? "Idempotency key: চালু" : "Idempotency key: বন্ধ"} />
        </button>
      </div>
    </div>
  );
}
