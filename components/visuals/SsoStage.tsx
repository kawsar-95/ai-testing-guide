"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CHECKS, CHECK_COUNT, checkOwner, checkStates, checksPassed, sceneFor, sessions, type AppId, type CheckName, type LinkInfo } from "@/lib/visuals/sso";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 400, y: 395 };
const IDP = { x: 400, y: 105, w: 52 };
const APP: Record<AppId, { x: number; y: number; w: number; tone: Tone }> = {
  A: { x: 130, y: 250, w: 52, tone: "blue" },
  B: { x: 670, y: 250, w: 52, tone: "violet" },
};

const r2 = (n: number) => Math.round(n * 100) / 100;

/** The point at distance r from (cx, cy), towards another point. */
function toward(cx: number, cy: number, r: number, tx: number, ty: number): readonly [number, number] {
  const dx = tx - cx;
  const dy = ty - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [r2(cx + (dx / len) * r), r2(cy + (dy / len) * r)];
}

type Ends = { a: readonly [number, number]; b: readonly [number, number] };
const ENDS: Record<"A" | "I" | "B", Ends> = {
  A: { a: toward(400, 380, 76, APP.A.x, APP.A.y), b: toward(APP.A.x, APP.A.y, 62, 400, 380) },
  I: { a: [400, 306], b: [400, 167] },
  B: { a: toward(400, 380, 76, APP.B.x, APP.B.y), b: toward(APP.B.x, APP.B.y, 62, 400, 380) },
};

const CHECK_BN: Record<CheckName, string> = {
  signature: "সিগনেচার",
  issuer: "ইস্যুয়ার",
  "time window": "সময়সীমা",
  audience: "অডিয়েন্স",
  nonce: "নন্স",
  replay: "রিপ্লে",
};

function linkText(info: LinkInfo): { en: string; bn: string } | null {
  switch (info.kind) {
    case "get":
      return { en: "ask for page", bn: "পেজ চাওয়া" };
    case "redirect":
      return { en: "redirect", bn: "রিডাইরেক্ট" };
    case "login":
      return { en: "login asked", bn: "লগইন চায়" };
    case "assertion":
      return { en: `assertion · aud ${info.aud ?? "?"}`, bn: `অ্যাসারশন · aud ${info.aud ?? "?"}` };
    case "post":
      return { en: `POST to App ${info.aud ?? "A"}`, bn: `App ${info.aud ?? "A"}-তে POST` };
    case "open":
      return { en: "page opens", bn: "পেজ খোলে" };
    case "noPassword":
      return { en: "no password", bn: "পাসওয়ার্ড নেই" };
    default:
      return null;
  }
}

const MARK = { pass: { glyph: "✓", colour: "#4f9a58" }, fail: { glyph: "✗", colour: "#d0683a" }, pending: { glyph: "·", colour: "#8a8174" } } as const;

/** One login at the IdP, two apps, and the six checks an app makes on the assertion. */
export function SsoStage({ step, reduced, onLive }: StageProps) {
  const [wrong, setWrong] = useState(true);
  const scene = sceneFor(step, wrong);
  const open = sessions(step, wrong);
  const owner = checkOwner(step);
  const states = checkStates(step, wrong);
  const passed = checksPassed(step, wrong);
  const refused = step >= 7 && wrong;

  const label = useBn("One login at the identity provider, two apps that check an assertion", "আইডেন্টিটি প্রোভাইডারে একটা লগইন, অ্যাসারশন যাচাই করা দুটো অ্যাপ");
  const group = useBn("Audience of the assertion", "অ্যাসারশনের অডিয়েন্স");
  const forB = useBn("Assertion for App B", "App B-র জন্য অ্যাসারশন");
  const forA = useBn("Assertion for App A", "App A-র জন্য অ্যাসারশন");

  const idpNote = step < 2 ? { en: "no session", bn: "সেশন নেই" } : step === 2 ? { en: "asks for login", bn: "লগইন চায়" } : { en: "session open", bn: "সেশন খোলা" };
  const noteA = open.a ? { en: "session open", bn: "সেশন খোলা" } : { en: "no session", bn: "সেশন নেই" };
  const noteB = step < 6 ? null : open.b ? { en: "session open", bn: "সেশন খোলা" } : { en: "refused · no session", bn: "প্রত্যাখ্যাত · সেশন নেই" };
  const header = owner ? { en: `App ${owner} checks · ${passed} / ${CHECK_COUNT}`, bn: `App ${owner} যাচাই · ${passed} / ${CHECK_COUNT}` } : null;
  const px = owner === "B" ? 600 : 20;

  const keys = ["A", "I", "B"] as const;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={IDP.x} y={IDP.y + IDP.w * 0.75} w={IDP.w * 1.55} active={scene.active === "idp"} />
        <Tile x={APP.A.x} y={APP.A.y + APP.A.w * 0.75} w={APP.A.w * 1.55} active={scene.active === "A"} />
        <Tile x={APP.B.x} y={APP.B.y + APP.B.w * 0.75} w={APP.B.w * 1.55} active={scene.active === "B"} />

        {keys.map((k) => {
          const info = scene[k];
          const e = ENDS[k];
          const response = info.state === "response";
          const from = response ? e.b : e.a;
          const to = response ? e.a : e.b;
          const text = linkText(info);
          const mid: readonly [number, number] = [r2((e.a[0] + e.b[0]) / 2), r2((e.a[1] + e.b[1]) / 2)];
          const bad = k === "B" && refused && step === 7;
          const colour = info.state === "response" ? "#4f9a58" : "#d0683a";
          return (
            <g key={k}>
              <Link id={`sso-link-${k}`} from={from} to={to} state={info.state} bend={0} />
              {!reduced && info.state !== "idle" ? <Traveller path={linkPath(from, to, 0)} colour={bad ? "#a8503a" : colour} /> : null}
              {text ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={text.en} bn={text.bn} tone={info.state === "response" ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · browser" bn="আপনি · ব্রাউজার" tone="green" />

        <IsoCube x={IDP.x} y={IDP.y} w={IDP.w} tone="yellow" icon="user" active={scene.active === "idp"} lines={[<SvgT key="a" en="IdP" bn="IdP" />, <SvgT key="b" en="provider" bn="প্রোভাইডার" />]} />
        <Pill className="dts-hop" x={IDP.x} y={IDP.y - IDP.w * 1.155 - 18} en={idpNote.en} bn={idpNote.bn} tone={open.idp ? "green" : "paper"} />

        <IsoCube x={APP.A.x} y={APP.A.y} w={APP.A.w} tone={APP.A.tone} icon="server" active={scene.active === "A"} lines={[<SvgT key="a" en="App A" bn="অ্যাপ A" />, <SvgT key="b" en="RP" bn="RP" />]} />
        <Pill className="dts-hop" x={APP.A.x} y={APP.A.y - APP.A.w * 1.155 - 18} en={noteA.en} bn={noteA.bn} tone={open.a ? "green" : "paper"} />

        <IsoCube x={APP.B.x} y={APP.B.y} w={APP.B.w} tone={APP.B.tone} icon="server" dim={step < 6} active={scene.active === "B"} lines={[<SvgT key="a" en="App B" bn="অ্যাপ B" />, <SvgT key="b" en="RP" bn="RP" />]} />
        {noteB ? <Pill className="dts-hop" x={APP.B.x} y={APP.B.y - APP.B.w * 1.155 - 18} en={noteB.en} bn={noteB.bn} tone={open.b ? "green" : "paper"} /> : null}

        {owner && header ? (
          <g>
            <rect x={px + 2} y={348} width={180} height={140} rx={10} fill="#1d1b18" opacity={0.18} />
            <rect x={px} y={345} width={180} height={140} rx={10} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
            <text x={px + 90} y={364} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
              <SvgT en={header.en} bn={header.bn} />
            </text>
            {CHECKS.map((name, i) => {
              const state = states[i] ?? "pending";
              const y = 384 + i * 17;
              return (
                <g key={name}>
                  {state === "fail" ? <rect x={px + 8} y={y - 12} width={164} height={16} rx={4} fill="#f6d9cc" /> : null}
                  <text x={px + 22} y={y} textAnchor="middle" fontSize="13" fontWeight="800" fill={MARK[state].colour}>
                    {MARK[state].glyph}
                  </text>
                  <text x={px + 38} y={y} fontSize="12" fontWeight={state === "fail" ? 800 : 500} fill="#1d1b18">
                    <SvgT en={name} bn={CHECK_BN[name]} />
                  </text>
                </g>
              );
            })}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!wrong} aria-label={forB} onClick={() => { setWrong(false); onLive(false); }}>
          <T en="Assertion for App B" bn="App B-র জন্য অ্যাসারশন" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={wrong} aria-label={forA} onClick={() => { setWrong(true); onLive(true); }}>
          <T en="Assertion for App A" bn="App A-র জন্য অ্যাসারশন" />
        </button>
      </div>
    </div>
  );
}
