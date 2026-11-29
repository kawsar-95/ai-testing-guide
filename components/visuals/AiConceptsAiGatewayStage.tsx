"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CASES,
  RATE_LIMIT,
  aFailed,
  aigStep,
  appState,
  appsAffected,
  budgetLeftCents,
  checksDone,
  dollars,
  effectiveCase,
  parseCase,
  rateNow,
  served,
  APP_COUNT,
  type CaseId,
} from "@/lib/visuals/ai-concepts-ai-gateway";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 290 };
const GATE = { x: 380, y: 250, w: 64 };
const PA = { x: 680, y: 130, w: 52 };
const PB = { x: 680, y: 370, w: 52 };

const APP_NAMES = [
  { en: "App A", bn: "অ্যাপ A" },
  { en: "App B", bn: "অ্যাপ B" },
  { en: "App C", bn: "অ্যাপ C" },
];

const CHECKS = [
  { en: "auth", bn: "auth" },
  { en: "limit", bn: "সীমা" },
  { en: "route", bn: "route" },
  { en: "fallback", bn: "fallback" },
  { en: "log", bn: "log" },
];

const CASE_LABEL: Record<CaseId, { en: string; bn: string }> = {
  "a-down": { en: "Provider A down", bn: "provider A বন্ধ" },
  "a-up": { en: "Provider A up", bn: "provider A চালু" },
  "gateway-down": { en: "Gateway down", bn: "gateway বন্ধ" },
};

function checkWidth(c: { en: string; bn: string }): number {
  return Math.max(c.en.length, c.bn.length) * 7.4 + 24;
}

/** One request through the gateway: auth, limits, route, fallback, log. A switch breaks A or the gateway. */
export function AiConceptsAiGatewayStage({ step, reduced, onLive }: StageProps) {
  const [caseId, setCaseId] = useState<CaseId>("a-down");
  const eff = effectiveCase(step, caseId);
  const down = eff === "gateway-down";
  const gateDown = down && step >= 1;
  const done = checksDone(step, caseId);
  const by = served(step, caseId);
  const aig = aigStep(step, caseId);
  const failedA = aFailed(step, caseId);
  const apps = appState(step, caseId);
  const lastStep = down && step >= 7;
  const left = dollars(budgetLeftCents(step, caseId));
  const rate = rateNow(step, caseId);

  const label = useBn(
    `AI gateway: ${APP_COUNT} apps, one gateway, provider A and provider B, ${appsAffected(step, caseId)} apps affected`,
    `AI gateway: ${APP_COUNT}টি অ্যাপ, একটা gateway, provider A ও provider B, ${appsAffected(step, caseId)}টি অ্যাপ আটকা`,
  );
  const group = useBn("Break something", "কিছু ভাঙুন");
  const caseNames = CASES.map((c) => CASE_LABEL[c]);
  const names = [useBn(caseNames[0].en, caseNames[0].bn), useBn(caseNames[1].en, caseNames[1].bn), useBn(caseNames[2].en, caseNames[2].bn)];

  // Link anchors.
  const a1 = [LAPTOP.x + 94, LAPTOP.y - 20] as const;
  const b1 = [GATE.x - GATE.w - 10, GATE.y] as const;
  const a2 = [GATE.x + GATE.w + 8, GATE.y - 28] as const;
  const b2 = [PA.x - PA.w - 10, PA.y + 14] as const;
  const a3 = [GATE.x + GATE.w + 8, GATE.y + 28] as const;
  const b3 = [PB.x - PB.w - 10, PB.y - 14] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0.1);
  const path3 = linkPath(a3, b3, -0.1);
  const mid = (p: readonly [number, number], q: readonly [number, number], bend: number): readonly [number, number] => [
    Math.round(((p[0] + q[0]) / 2 - (q[1] - p[1]) * bend * 0.5) * 100) / 100,
    Math.round(((p[1] + q[1]) / 2 + (q[0] - p[0]) * bend * 0.5) * 100) / 100,
  ];
  const m2 = mid(a2, b2, 0.1);
  const m3 = mid(a3, b3, -0.1);

  const reachedA = step >= 3 && !down;
  const reachedB = by === "B" || (eff === "a-down" && step >= 5);
  const linkApp = gateDown ? "request" : by ? "response" : "request";
  const linkA = !reachedA ? "idle" : failedA ? "request" : step >= 4 ? "response" : "request";
  const linkB = !reachedB ? "skipped" : step >= 6 ? "response" : "request";

  const gateNote =
    gateDown
      ? { en: "down", bn: "বন্ধ" }
      : step === 1
        ? { en: "key valid", bn: "key ঠিক আছে" }
        : step === 2
          ? { en: `budget ${left} · ${rate} / ${RATE_LIMIT}`, bn: `বাজেট ${left} · ${rate} / ${RATE_LIMIT}` }
          : step === 3
            ? { en: "route: A", bn: "route: A" }
            : step === 5 && by === "B"
              ? { en: "route: B", bn: "route: B" }
              : step >= 6
                ? { en: `logged · ${left} left`, bn: `log হয়েছে · ${left} বাকি` }
                : null;

  const noteA = lastStep
    ? { en: "still up", bn: "চালু আছে" }
    : failedA
      ? { en: "down · error", bn: "বন্ধ · error" }
      : step >= 4 && by === "A"
        ? { en: "answers · step 0", bn: "উত্তর · ধাপ 0" }
        : null;
  const noteB = lastStep
    ? { en: "still up", bn: "চালু আছে" }
    : by === "B"
      ? { en: "answers · step 1", bn: "উত্তর · ধাপ 1" }
      : step === 5 && eff === "a-up"
        ? { en: "not needed", bn: "লাগেনি" }
        : null;

  // Which dot travels: the request out, the answer back, or none while the gateway thinks.
  const travel: { path: string; reverse: boolean; colour: string } | null =
    reduced
      ? null
      : step === 0 || (gateDown && step >= 1)
        ? { path: path1, reverse: false, colour: "#d0683a" }
        : step === 3
          ? { path: path2, reverse: false, colour: "#d0683a" }
          : step === 4 && eff === "a-up"
            ? { path: path2, reverse: true, colour: "#4f9a58" }
            : step === 5 && eff === "a-down"
              ? { path: path3, reverse: false, colour: "#d0683a" }
              : step === 6
                ? { path: path1, reverse: true, colour: "#4f9a58" }
                : null;

  const rowW = CHECKS.reduce((s, c) => s + checkWidth(c), 0) + (CHECKS.length - 1) * 8;
  let cursor = GATE.x - rowW / 2;
  const row = CHECKS.map((c, i) => {
    const w = checkWidth(c);
    const x = Math.round((cursor + w / 2) * 100) / 100;
    cursor += w + 8;
    return { c, x, ok: i < done };
  });

  const gateTop = GATE.y - GATE.w * 1.155 - 18;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0 || by !== null} />
        <Tile x={GATE.x} y={GATE.y + GATE.w * 0.75} w={GATE.w * 1.55} active={!gateDown && step >= 1 && step <= 6} />
        <Tile x={PA.x} y={PA.y + PA.w * 0.75} w={PA.w * 1.55} active={reachedA && step === 4 && !failedA} />
        <Tile x={PB.x} y={PB.y + PB.w * 0.75} w={PB.w * 1.55} active={by === "B" && step === 5} />

        <Link id="gw-link-app" from={a1} to={b1} state={linkApp} bend={0} />
        <Link id="gw-link-a" from={a2} to={b2} state={linkA} bend={0.1} />
        <Link id="gw-link-b" from={a3} to={b3} state={linkB} bend={-0.1} />
        {travel ? <Traveller path={travel.path} reverse={travel.reverse} colour={travel.colour} /> : null}
        <Pill className="dts-hop" x={Math.round((a1[0] + b1[0]) / 2)} y={a1[1] - 38} en={gateDown ? "no answer" : by ? "answer" : "gateway key"} bn={gateDown ? "উত্তর নেই" : by ? "উত্তর" : "gateway key"} tone={by && !gateDown ? "green" : "paper"} />
        {reachedA ? <Pill className="dts-hop" x={m2[0]} y={m2[1]} en={failedA ? "error" : step >= 4 ? "ok" : "step 0"} bn={failedA ? "error" : step >= 4 ? "ঠিক" : "ধাপ 0"} tone={failedA ? "paper" : step >= 4 ? "green" : "paper"} /> : null}
        {reachedB ? <Pill className="dts-hop" x={m3[0]} y={m3[1]} en={aig === 1 && step >= 6 ? "ok" : "step 1"} bn={aig === 1 && step >= 6 ? "ঠিক" : "ধাপ 1"} tone={step >= 6 ? "green" : "paper"} /> : null}

        {APP_NAMES.map((n, i) => (
          <Pill key={n.en} className={apps === "wait" ? undefined : "dts-hop"} x={LAPTOP.x} y={150 + i * 32} en={apps === "ok" ? `${n.en} · ok` : apps === "fail" ? `${n.en} · no model` : n.en} bn={apps === "ok" ? `${n.bn} · ঠিক` : apps === "fail" ? `${n.bn} · মডেল নেই` : n.bn} tone={apps === "ok" ? "green" : "paper"} />
        ))}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || by !== null} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="your apps" bn="আপনার অ্যাপ" tone="green" />

        <IsoCube x={GATE.x} y={GATE.y} w={GATE.w} tone={gateDown ? "yellow" : "blue"} icon="level" active={!gateDown && step >= 1 && step <= 6} dim={gateDown} lines={[<SvgT key="a" en="AI gateway" bn="AI gateway" />, <SvgT key="b" en={gateDown ? "down" : "one gate"} bn={gateDown ? "বন্ধ" : "একটাই গেট"} />]} />
        {gateNote ? <Pill className="dts-hop" x={GATE.x} y={gateTop} en={gateNote.en} bn={gateNote.bn} tone={gateDown ? "paper" : "green"} /> : null}
        {step >= 3 && !down ? <Pill className="dts-hop" x={GATE.x} y={GATE.y + GATE.w * 1.155 + 24} en="provider key inside" bn="provider key ভেতরে" tone="green" /> : null}

        {row.map(({ c, x, ok }) => (
          <Pill key={c.en} x={x} y={430} en={c.en} bn={c.bn} tone={ok ? "green" : "paper"} />
        ))}

        <IsoCube x={PA.x} y={PA.y} w={PA.w} tone="violet" icon="server" dim={!reachedA && !lastStep} lines={[<SvgT key="a" en="Provider A" bn="provider A" />, <SvgT key="b" en="first model" bn="প্রথম মডেল" />]} />
        {noteA ? <Pill className="dts-hop" x={PA.x} y={PA.y - PA.w * 1.155 - 18} en={noteA.en} bn={noteA.bn} tone={failedA ? "paper" : "green"} /> : null}
        <IsoCube x={PB.x} y={PB.y} w={PB.w} tone="green" icon="server" dim={!reachedB && !lastStep} lines={[<SvgT key="a" en="Provider B" bn="provider B" />, <SvgT key="b" en="fallback" bn="fallback" />]} />
        {noteB ? <Pill className="dts-hop" x={PB.x} y={PB.y + PB.w * 1.155 + 22} en={noteB.en} bn={noteB.bn} tone={by === "B" || lastStep ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {CASES.map((c, i) => (
          <button
            key={c}
            type="button"
            className="btn btn-outline"
            aria-pressed={eff === c}
            aria-label={names[i]}
            onClick={() => {
              const next = parseCase(c);
              setCaseId(next);
              onLive(next);
            }}
          >
            <T en={CASE_LABEL[c].en} bn={CASE_LABEL[c].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
