"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ORDERS, checkOn, orderRef, outcomeAt, stepRequest, type Order } from "@/lib/visuals/api-object-auth-jwt";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 120, y: 330 };
const API = { x: 440, y: 260, w: 60 };
const DB = { x: 680, y: 290, w: 56 };
const CARD_Y: Record<number, number> = { 7: 195, 8: 385 };

type TagTone = "paper" | "green" | "danger";

/** A label like Pill, with a red tone for a leak or a refused token. */
function Tag({ x, y, en, bn, tone }: { x: number; y: number; en: string; bn: string; tone: TagTone }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  const fill = tone === "green" ? "#cfe3b2" : tone === "danger" ? "#f6cdbd" : "#fffaf2";
  return (
    <g>
      <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill={fill} stroke={tone === "danger" ? "#d0683a" : "#1d1b18"} strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** The anchor of a link on the edge of an object. */
function edge(c: readonly [number, number], r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((c[0] + (dx / len) * r) * 100) / 100, Math.round((c[1] + (dy / len) * r) * 100) / 100];
}

function midOf(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [(a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09];
}

/** User A, the API with its checks, and the orders database: swap the ID, with the object check on or off. */
export function ApiObjectAuthJwtStage({ step, reduced, onLive }: StageProps) {
  const [manual, setManual] = useState<boolean | null>(null);
  const check = checkOn(step, manual);
  const req = stepRequest(step);
  const out = outcomeAt(step, check);
  const login = step === 0;
  const inFlight = req !== null && out === null;
  const badToken = step === 7;

  const label = useBn("User A, the API and the orders database: one ID swap", "ব্যবহারকারী A, API আর অর্ডারের ডেটাবেস: একটা ID বদল");
  const group = useBn("Object-level check", "অবজেক্ট-স্তরের যাচাই");
  const offLabel = useBn("Check off", "যাচাই বন্ধ");
  const onLabel = useBn("Check on", "যাচাই চালু");

  const laptopC: readonly [number, number] = [LAPTOP.x, LAPTOP.y - 20];
  const apiC: readonly [number, number] = [API.x, API.y];
  const dbC: readonly [number, number] = [DB.x, DB.y];
  const a1 = edge(laptopC, 80, apiC);
  const b1 = edge(apiC, API.w + 10, laptopC);
  const a2 = edge(apiC, API.w + 10, dbC);
  const b2 = edge(dbC, DB.w + 10, apiC);
  const m1 = midOf(a1, b1);
  const m2 = midOf(a2, b2);

  const ok = out !== null && out.status === 200;
  const link1 = login ? "response" : out ? (ok ? "response" : "skipped") : inFlight ? "request" : "idle";
  const link2 = out?.read ? "response" : out ? "skipped" : "idle";
  const leakColour = out?.leaked ? "#d0683a" : "#4f9a58";

  const reqRef = req ? orderRef(req.order, step) : "";
  const reqText = login ? "POST /login" : `GET /orders/${reqRef}`;

  const resultTag = out
    ? out.leaked
      ? { en: `200 · B's order ${orderRef(out.read as Order, step)}`, bn: `200 · B-র অর্ডার ${orderRef(out.read as Order, step)}`, tone: "danger" as const }
      : out.status === 200
        ? { en: `200 · own order ${orderRef(out.read as Order, step)}`, bn: `200 · নিজের অর্ডার ${orderRef(out.read as Order, step)}`, tone: "green" as const }
        : out.status === 403
          ? { en: "403 · refused", bn: "403 · প্রত্যাখ্যাত", tone: "paper" as const }
          : { en: "401 · bad token", bn: "401 · ভুল টোকেন", tone: "paper" as const }
    : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={login || inFlight} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={out !== null || inFlight} />
        <Tile x={DB.x} y={DB.y + DB.w * 0.75} w={DB.w * 1.55} active={out?.read != null} />

        <Link id="apijwt-link-api" from={a1} to={b1} state={link1} />
        <Link id="apijwt-link-db" from={a2} to={b2} state={link2} />
        {!reduced && (login || inFlight) ? <Traveller path={linkPath(a1, b1)} reverse={login} colour={login ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && ok ? <Traveller path={linkPath(a1, b1)} reverse colour={leakColour} /> : null}
        {!reduced && out?.read ? <Traveller path={linkPath(a2, b2)} reverse colour={leakColour} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={login || inFlight} />
        <IsoCube x={API.x} y={API.y} w={API.w} tone="yellow" icon="server" active={out !== null || inFlight} lines={[<SvgT key="a" en="API" bn="API" />, <SvgT key="b" en="server" bn="সার্ভার" />]} />
        <IsoCube x={DB.x} y={DB.y} w={DB.w} tone="blue" icon="db" dim={step === 0} lines={[<SvgT key="a" en="Orders" bn="অর্ডার" />, <SvgT key="b" en="database" bn="ডেটাবেস" />]} />

        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="user A" bn="ব্যবহারকারী A" tone="green" />
        <Tag x={LAPTOP.x} y={238} en={badToken ? "alg: none" : "JWT · user A"} bn={badToken ? "alg: none" : "JWT · ব্যবহারকারী A"} tone={badToken ? "danger" : "paper"} />
        {resultTag ? <Tag x={LAPTOP.x} y={200} en={resultTag.en} bn={resultTag.bn} tone={resultTag.tone} /> : null}

        {req || login ? <Pill className="dts-hop" x={m1[0]} y={m1[1]} en={reqText} bn={reqText} /> : null}
        {out?.read ? <Pill className="dts-hop" x={m2[0]} y={m2[1]} en={`order ${orderRef(out.read, step)}`} bn={`অর্ডার ${orderRef(out.read, step)}`} /> : null}

        {step >= 3 ? (check ? <Pill x={API.x} y={160} en="object check" bn="অবজেক্ট যাচাই" tone="green" /> : <Tag x={API.x} y={160} en="no object check" bn="অবজেক্ট যাচাই নেই" tone="danger" />) : null}
        {step >= 1 ? (badToken ? <Tag x={API.x} y={362} en="alg none ✗" bn="alg none ✗" tone="danger" /> : <Pill x={API.x} y={362} en="exp · alg ✓" bn="মেয়াদ · alg ✓" tone="green" />) : null}

        {ORDERS.map((o) => {
          const read = out?.read?.id === o.id;
          const tone: TagTone = read ? (out?.leaked ? "danger" : "green") : "paper";
          const ref = orderRef(o, step);
          const own = o.owner === "A";
          return <Tag key={o.id} x={DB.x} y={CARD_Y[o.id] ?? 195} en={step >= 6 ? `${ref} · ${o.owner}` : `order ${ref} · ${o.owner}`} bn={step >= 6 ? `${ref} · ${o.owner}` : `অর্ডার ${ref} · ${o.owner}`} tone={own && !read ? "paper" : tone} />;
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!check} aria-label={offLabel} onClick={() => { setManual(false); onLive(false); }}>
          <T en="Check off" bn="যাচাই বন্ধ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={check} aria-label={onLabel} onClick={() => { setManual(true); onLive(true); }}>
          <T en="Check on" bn="যাচাই চালু" />
        </button>
      </div>
    </div>
  );
}
