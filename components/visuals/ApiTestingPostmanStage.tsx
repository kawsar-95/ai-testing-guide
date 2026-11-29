"use client";

import { useState } from "react";
import { useBn } from "@/components/i18n/useBn";
import { BASE_ORDERS, METHODS, isIdempotent, methodAt, ordersAt, repliedAt, sameAfterRetry, sendsAt, statusAt, DEFAULT_METHOD, type Method } from "@/lib/visuals/api-testing-postman";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 140, y: 340 };
const API = { x: 620, y: 270, w: 62 };

// Request leaves the laptop below the line, the reply comes back above it.
const REQ_FROM: readonly [number, number] = [226, 352];
const REQ_TO: readonly [number, number] = [550, 300];
const RES_FROM: readonly [number, number] = [550, 280];
const RES_TO: readonly [number, number] = [226, 325];
const REQ_MID: readonly [number, number] = [391, 354];
const RES_MID: readonly [number, number] = [383, 276];

/** Order slips under the API cube: one square per order on the server. */
function Slips({ count, dup }: { count: number; dup: boolean }) {
  const shown = Math.min(count, 4);
  const startX = API.x - ((shown - 1) * 30) / 2;
  const items: number[] = [];
  for (let i = 0; i < shown; i++) items.push(i);
  return (
    <g>
      {items.map((i) => (
        <g key={i}>
          <rect x={startX + i * 30 - 11 + 1.5} y={396 + 2} width={22} height={22} rx={3} fill="#1d1b18" />
          <rect x={startX + i * 30 - 11} y={396} width={22} height={22} rx={3} fill={dup && i >= BASE_ORDERS ? "#f2c4a8" : "#fffaf2"} stroke="#1d1b18" strokeWidth={2} style={{ transition: "fill 300ms ease" }} />
          <path d={`M${startX + i * 30 - 6} ${403}H${startX + i * 30 + 6}M${startX + i * 30 - 6} ${409}H${startX + i * 30 + 3}`} stroke="#46413b" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

/** A Postman laptop sends a request to an API cube; the orders count shows the effect of a retry. */
export function ApiTestingPostmanStage({ step, reduced, onLive }: StageProps) {
  const [picked, setPicked] = useState<Method>(DEFAULT_METHOD);
  const method = methodAt(step, picked);
  const sends = sendsAt(step);
  const orders = ordersAt(step, picked);
  const replied = repliedAt(step);
  const status = statusAt(step, picked);
  const idem = isIdempotent(method);
  const duplicate = !sameAfterRetry(method);

  const label = useBn("A Postman request sent to an API, with a retry", "Postman থেকে API-তে পাঠানো একটা রিকোয়েস্ট আর তার retry");
  const group = useBn("Method", "মেথড (method)");
  const reqPath = linkPath(REQ_FROM, REQ_TO);
  const resPath = linkPath(RES_FROM, RES_TO);
  const reqText = `${sends > 1 ? `#${sends} ` : ""}${method} /orders`;
  const resText = status ? `${status.code} ${status.text}` : "";
  const ordersText = `orders: ${orders}`;
  const showDup = step >= 3 && duplicate;
  const checkText = idem ? "check passes" : "check: duplicate!";
  const checkBn = idem ? "চেক পাস" : "চেক: দুবার হয়েছে!";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={!replied || step === 3} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step >= 1} />

        <Link id="api-link-req" from={REQ_FROM} to={REQ_TO} state="request" />
        <Link id="api-link-res" from={RES_FROM} to={RES_TO} state={replied ? "response" : "idle"} />
        {!reduced ? <Traveller path={reqPath} colour="#d0683a" /> : null}
        {!reduced && replied ? <Traveller path={resPath} colour="#4f9a58" /> : null}

        <Pill className="dts-hop" x={REQ_MID[0]} y={REQ_MID[1]} en={reqText} bn={reqText} />
        {replied ? <Pill className="dts-hop" x={RES_MID[0]} y={RES_MID[1]} en={resText} bn={resText} tone="green" /> : <Pill className="dts-hop" x={RES_MID[0]} y={RES_MID[1]} en="reply lost ✗" bn="উত্তর হারাল ✗" />}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={!replied || step === 3} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · Postman" bn="আপনি · Postman" tone="green" />
        {!replied ? <Pill className="dts-hop" x={LAPTOP.x} y={238} en="no reply: retry?" bn="উত্তর নেই: আবার?" /> : null}

        <IsoCube x={API.x} y={API.y} w={API.w} tone="yellow" icon="server" active={step >= 1} lines={[<SvgT key="a" en="API" bn="এপিআই" />]} />
        {step >= 4 ? <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en={idem ? "idempotent" : "not guaranteed"} bn={idem ? "idempotent ✓" : "নিশ্চয়তা নেই"} tone={idem ? "green" : "paper"} /> : null}
        <Pill className="dts-hop" x={API.x} y={API.y + API.w * 1.155 + 22} en={ordersText} bn={ordersText} tone={showDup ? "paper" : "green"} />
        <Slips count={orders} dup={showDup} />
        {step >= 5 ? <Pill className="dts-hop" x={385} y={200} en={checkText} bn={checkBn} tone={idem ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {METHODS.map((m) => (
          <button key={m} type="button" className="btn btn-outline" aria-pressed={picked === m} onClick={() => { setPicked(m); onLive(m); }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
