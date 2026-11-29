"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { OTHER_ORDER, OWN_ORDER, OWNER, SESSION_USER, SQL_PAYLOAD, XSS_PAYLOAD, sceneFor } from "@/lib/visuals/web-app-security-proxy";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 250 };
const PROXY = { x: 400, y: 250, w: 58 };
const SERVER = { x: 690, y: 250, w: 52 };
const ORDERS = [OWN_ORDER, OTHER_ORDER] as const;

const RUST = "#d0683a";
const GREEN = "#4f9a58";

/** A tester, a proxy and a server with two orders. The switch turns the owner check on or off. */
export function WebAppSecurityProxyStage({ step, reduced, onLive }: StageProps) {
  const [live, setLive] = useState<boolean | null>(null);
  const scene = sceneFor(step, live === null ? undefined : live);
  const on = scene.ownerCheck;
  const refused = scene.status === 403;
  const leaked = scene.answered && scene.foreignRows > 0;

  const label = useBn(
    `A tester, a proxy and the app. Order ${scene.order} is requested. Owner check ${on ? "on" : "off"}.`,
    `টেস্টার, প্রক্সি আর অ্যাপ। order ${scene.order} চাওয়া হয়েছে। মালিক-যাচাই ${on ? "চালু" : "বন্ধ"}।`,
  );
  const group = useBn("Owner check", "মালিক-যাচাই");
  const offLabel = useBn("Owner check off", "মালিক-যাচাই বন্ধ");
  const onLabel = useBn("Owner check on", "মালিক-যাচাই চালু");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [PROXY.x - PROXY.w - 10, PROXY.y] as const;
  const a2 = [PROXY.x + PROXY.w + 10, PROXY.y] as const;
  const b2 = [SERVER.x - SERVER.w - 10, SERVER.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);

  // How each link looks and what its pill says, by step (see the rules for what each step shows).
  const reply = scene.answered;
  const replyState = refused ? "request" : "response";
  const replyColour = refused ? RUST : GREEN;
  const l1State = step === 5 ? "idle" : reply ? replyState : "request";
  const l2State = step < 3 || step === 5 ? "idle" : reply ? replyState : "request";
  const dot1 = step === 0 || step === 3 || reply || scene.payloads;
  const dot2 = step === 3 || reply || scene.payloads;
  const replyText = scene.status === 403 ? { en: "403 · refused", bn: "403 · আটকানো" } : { en: "200 · data", bn: "200 · ডেটা" };
  const pill1 = step === 5 ? null : reply ? replyText : scene.payloads ? { en: "payload", bn: "পেলোড" } : { en: `ID ${OWN_ORDER}`, bn: `ID ${OWN_ORDER}` };
  const pill2 = step < 3 || step === 5 ? null : reply ? replyText : scene.payloads ? { en: "payload", bn: "পেলোড" } : { en: `ID ${scene.order}`, bn: `ID ${scene.order}` };

  const requestText = scene.payloads ? `GET /search?q=${SQL_PAYLOAD}` : `GET /api/orders/${scene.order}`;
  const asked = step === 3 || scene.answered;

  const proxyNote = scene.holding
    ? scene.edited
      ? { en: `edit ${OWN_ORDER} → ${OTHER_ORDER}`, bn: `বদল ${OWN_ORDER} → ${OTHER_ORDER}` }
      : { en: "holding request", bn: "অনুরোধ ধরা" }
    : null;
  const badge = scene.atServer || step === 5 ? { en: `owner check: ${on ? "on" : "off"}`, bn: `মালিক-যাচাই: ${on ? "চালু" : "বন্ধ"}` } : null;
  const verdict = scene.payloads
    ? { en: "access · SQL · XSS", bn: "access · SQL · XSS" }
    : leaked
      ? { en: "user B sees user A's data", bn: "user B দেখছেন user A-এর ডেটা" }
      : refused
        ? { en: "refused: not the owner", bn: "আটকানো: মালিক নন" }
        : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={PROXY.x} y={PROXY.y + PROXY.w * 0.75} w={PROXY.w * 1.55} active={scene.holding} />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={asked} />

        <Link id="wasp-link-1" from={a1} to={b1} state={l1State} bend={0} />
        <Link id="wasp-link-2" from={a2} to={b2} state={l2State} bend={0} />
        {!reduced && dot1 ? <Traveller path={path1} reverse={reply} colour={reply ? replyColour : RUST} /> : null}
        {!reduced && dot2 ? <Traveller path={path2} reverse={reply} colour={reply ? replyColour : RUST} /> : null}
        {pill1 ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 24} en={pill1.en} bn={pill1.bn} tone={reply && !refused ? "paper" : reply ? "green" : "paper"} /> : null}
        {pill2 ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en={pill2.en} bn={pill2.bn} tone={reply && refused ? "green" : "paper"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="tester · browser" bn="টেস্টার · ব্রাউজার" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 100} en={`session: user ${SESSION_USER}`} bn={`সেশন: user ${SESSION_USER}`} />

        <IsoCube x={PROXY.x} y={PROXY.y} w={PROXY.w} tone="violet" icon="change" active={scene.holding} dim={step === 5} lines={[<SvgT key="a" en="Proxy" bn="প্রক্সি" />, <SvgT key="b" en="Burp · ZAP" bn="Burp · ZAP" />]} />
        {proxyNote ? <Pill className="dts-hop" x={PROXY.x} y={PROXY.y - PROXY.w * 1.155 - 18} en={proxyNote.en} bn={proxyNote.bn} /> : null}

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone={on && scene.atServer ? "green" : "yellow"} icon="db" active={asked} lines={[<SvgT key="a" en="Juice Shop" bn="Juice Shop" />, <SvgT key="b" en="app" bn="অ্যাপ" />]} />
        {badge ? <Pill className="dts-hop" x={SERVER.x} y={SERVER.y - SERVER.w * 1.155 - 18} en={badge.en} bn={badge.bn} tone={on ? "green" : "paper"} /> : null}

        {/* The two orders in the app's data. The asked one is outlined; the answer fills it or refuses it. */}
        <text x={SERVER.x} y={349} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="orders in the app" bn="অ্যাপের order" />
        </text>
        {ORDERS.map((id, i) => {
          const y = 358 + i * 34;
          const isAsked = asked && scene.order === id;
          const done = isAsked && scene.answered;
          const foreign = OWNER[id] !== SESSION_USER;
          const fill = done && !refused ? (foreign ? "#f3c9b5" : "#cfe3b2") : "#fffaf2";
          return (
            <g key={id}>
              <rect x={SERVER.x - 80} y={y} width={160} height={28} rx={6} fill={fill} stroke={isAsked ? "#1d1b18" : "#c6bbac"} strokeWidth={isAsked ? 2.6 : 1.5} strokeDasharray={done && refused ? "5 4" : undefined} />
              <text x={SERVER.x - 68} y={y + 19} fontSize="12" fontWeight="700" fill="#1d1b18">
                <SvgT en={`${id} · user ${OWNER[id]}`} bn={`${id} · user ${OWNER[id]}`} />
              </text>
              {done ? (
                <text x={SERVER.x + 66} y={y + 19} textAnchor="end" fontSize="14" fontWeight="800" fill={refused ? RUST : foreign ? RUST : GREEN}>
                  {refused ? "✗" : "→"}
                </text>
              ) : null}
            </g>
          );
        })}

        <Pill className="dts-hop" x={PROXY.x} y={60} en={requestText} bn={requestText} />
        {scene.payloads ? <Pill className="dts-hop" x={PROXY.x} y={98} en={`name=${XSS_PAYLOAD}`} bn={`name=${XSS_PAYLOAD}`} /> : null}
        {verdict ? <Pill className="dts-hop" x={PROXY.x - 60} y={440} en={verdict.en} bn={verdict.bn} tone={refused ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!on} aria-label={offLabel} onClick={() => { setLive(false); onLive(false); }}>
          <T en="Check off" bn="যাচাই বন্ধ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={on} aria-label={onLabel} onClick={() => { setLive(true); onLive(true); }}>
          <T en="Check on" bn="যাচাই চালু" />
        </button>
      </div>
    </div>
  );
}
