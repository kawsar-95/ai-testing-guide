"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BUTTONS, CLIENT_FILE_KB, IMPORTS_KB, SECRETS_EXPOSED, STEP_BUNDLE, STEP_SECRET, bundleKb, cartCountAt, hydratedAt } from "@/lib/visuals/nextjs-server-client";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const SERVER = { x: 150, y: 170, w: 58 };
const BROWSER = { x: 620, y: 340 };
const CARD = { x: 520, y: 52, w: 250, h: 126 };

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(from: readonly [number, number], toward: readonly [number, number], radius: number): readonly [number, number] {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(from[0] + (dx / len) * radius), r2(from[1] + (dy / len) * radius)];
}

/** The middle of a curved link (the curve bends half as far as its control point). */
function curveMid(a: readonly [number, number], b: readonly [number, number], bend: number): readonly [number, number] {
  return [r2((a[0] + b[0]) / 2 - ((b[1] - a[1]) * bend) / 2), r2((a[1] + b[1]) / 2 + ((b[0] - a[0]) * bend) / 2)];
}

const SERVER_C: readonly [number, number] = [SERVER.x, SERVER.y];
const BROWSER_C: readonly [number, number] = [BROWSER.x, BROWSER.y - 20];
const A = anchor(SERVER_C, BROWSER_C, SERVER.w + 10);
const B = anchor(BROWSER_C, SERVER_C, 62);
const HTML_BEND = 0.18;
const JS_BEND = -0.18;
const HTML_MID = curveMid(A, B, HTML_BEND);
const JS_MID = curveMid(A, B, JS_BEND);

/** The page, as the server renders it, then the browser makes it live. */
export function NextjsServerClientStage({ step, reduced, onLive }: StageProps) {
  const [client, setClient] = useState(true);
  const hydrated = hydratedAt(step, client);
  const count = cartCountAt(step, client);
  const kb = bundleKb(client);
  const shown = step >= 2;
  const label = useBn("A page rendered on the server, sent as HTML, then hydrated in the browser", "সার্ভারে রেন্ডার হওয়া পেজ HTML হয়ে এসে ব্রাউজারে hydrate হচ্ছে");
  const group = useBn("Counter file", "কাউন্টার ফাইল");
  const serverLabel = useBn("Server Component", "সার্ভার কম্পোনেন্ট");
  const clientLabel = useBn("use client file", "use client ফাইল");

  const htmlState = step < 1 ? "idle" : step === 1 ? "request" : "response";
  const jsState = step < STEP_BUNDLE ? "idle" : !client ? "skipped" : step === STEP_BUNDLE ? "request" : "response";
  const htmlPath = linkPath(A, B, HTML_BEND);
  const jsPath = linkPath(A, B, JS_BEND);
  const status = hydrated ? { en: "hydrated · live", bn: "hydrate হয়েছে · চালু" } : step >= STEP_BUNDLE + 1 && !client ? { en: "no handler", bn: "হ্যান্ডলার নেই" } : { en: "static HTML", bn: "স্থির HTML" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={step === 0} />
        <Tile x={BROWSER.x} y={BROWSER.y + 28} w={104} active={step === 2 || step === 4 || step === 5} />

        <Link id="nsc-link-html" from={A} to={B} state={htmlState} bend={HTML_BEND} />
        <Link id="nsc-link-js" from={A} to={B} state={jsState} bend={JS_BEND} />
        {!reduced && step === 1 ? <Traveller path={htmlPath} colour="#d0683a" /> : null}
        {!reduced && step === STEP_BUNDLE && client ? <Traveller path={jsPath} colour="#d0683a" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={HTML_MID[0]} y={HTML_MID[1]} en="HTML stream" bn="HTML স্ট্রিম" tone={step >= 2 ? "green" : "paper"} /> : null}
        {step >= STEP_BUNDLE ? <Pill className="dts-hop" x={JS_MID[0]} y={JS_MID[1]} en={client ? `JS bundle · ${kb} KB` : "no JS · 0 KB"} bn={client ? `JS বান্ডল · ${kb} KB` : "JS নেই · 0 KB"} tone={client ? "green" : "paper"} /> : null}

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone="yellow" icon="server" active={step === 0} lines={[<SvgT key="a" en="Server" bn="সার্ভার" />]} />
        <Pill className="dts-hop" x={SERVER.x} y={SERVER.y - SERVER.w * 1.155 - 18} en={step >= STEP_SECRET ? "page.tsx · 0 KB JS" : "renders page.tsx"} bn={step >= STEP_SECRET ? "page.tsx · 0 KB JS" : "page.tsx রেন্ডার"} />
        {step >= STEP_SECRET ? <Pill className="dts-hop" x={SERVER.x} y={SERVER.y + SERVER.w * 1.155 + 22} en="key stays here" bn="key এখানেই থাকে" tone="green" /> : null}
        {step >= STEP_BUNDLE && client ? (
          <g className="dts-hop">
            <Pill x={SERVER.x} y={SERVER.y + SERVER.w * 1.155 + 70} en={`counter.tsx · ${CLIENT_FILE_KB} KB`} bn={`counter.tsx · ${CLIENT_FILE_KB} KB`} />
            <Pill x={SERVER.x} y={SERVER.y + SERVER.w * 1.155 + 108} en={`its imports · ${IMPORTS_KB} KB`} bn={`ইম্পোর্ট · ${IMPORTS_KB} KB`} />
          </g>
        ) : null}

        <g opacity={shown ? 1 : 0.3} style={reduced ? undefined : { transition: "opacity 300ms ease" }}>
          <rect x={CARD.x + 2} y={CARD.y + 4} width={CARD.w} height={CARD.h} rx="10" fill="#1d1b18" opacity="0.18" />
          <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx="10" fill="#fffaf2" stroke="#46413b" strokeWidth="2" strokeDasharray={shown ? undefined : "5 6"} />
          <path d={`M${CARD.x} ${CARD.y + 26}H${CARD.x + CARD.w}`} stroke="#46413b" strokeWidth="1" opacity="0.35" />
          <circle cx={CARD.x + 14} cy={CARD.y + 13} r="4" fill="#d0683a" />
          <circle cx={CARD.x + 28} cy={CARD.y + 13} r="4" fill="#f0c460" />
          <circle cx={CARD.x + 42} cy={CARD.y + 13} r="4" fill="#4f9a58" />
          {shown ? (
            <>
              <text x={CARD.x + 16} y={CARD.y + 52} fontSize="14" fontWeight="800" fill="#1d1b18">
                <SvgT en="Shop" bn="শপ" />
              </text>
              <text x={CARD.x + CARD.w - 16} y={CARD.y + 52} textAnchor="end" fontSize="13" fontWeight="600" fill="#1d1b18">
                <SvgT en={`In cart: ${count}`} bn={`কার্টে: ${count}`} />
              </text>
              <Pill x={CARD.x + CARD.w / 2} y={CARD.y + 80} en="Add to cart" bn="কার্টে যোগ করুন" tone={hydrated ? "green" : "paper"} />
              <text x={CARD.x + CARD.w / 2} y={CARD.y + 112} textAnchor="middle" fontSize="12" fontWeight="600" fill={hydrated ? "#4f9a58" : "#8a8277"}>
                <SvgT en={`${status.en} · ${hydrated ? BUTTONS : 0} / ${BUTTONS}`} bn={`${status.bn} · ${hydrated ? BUTTONS : 0} / ${BUTTONS}`} />
              </text>
            </>
          ) : null}
        </g>

        <IsoLaptop x={BROWSER.x} y={BROWSER.y} active={step === 2 || step === 4 || step === 5} />
        <Pill x={BROWSER.x} y={BROWSER.y + 78} en="you · browser" bn="আপনি · ব্রাউজার" tone="green" />
        {step >= STEP_SECRET ? <Pill className="dts-hop" x={BROWSER.x} y={BROWSER.y + 114} en={`secrets here: ${SECRETS_EXPOSED}`} bn={`এখানে secret: ${SECRETS_EXPOSED}`} tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!client} aria-label={serverLabel} onClick={() => { setClient(false); onLive(false); }}>
          <T en="Server Component" bn="সার্ভার কম্পোনেন্ট" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={client} aria-label={clientLabel} onClick={() => { setClient(true); onLive(true); }}>
          <T en="use client file" bn="use client ফাইল" />
        </button>
      </div>
    </div>
  );
}
