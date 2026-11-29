"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_FIXES, GATES, fixesAt, firstClosed, gatesShown, mailLeaked, type Fixes, type Gate } from "@/lib/visuals/ai-security";
import { IsoCube, IsoDefs, IsoLaptop, Pill, SvgT, Tile, Traveller, Link } from "./iso";
import type { StageProps } from "./StepVisual";

const ATTACKER = { x: 100, y: 160 };
const ASSISTANT = { x: 400, y: 160, w: 58 };
const INBOX = { x: 690, y: 160, w: 50 };
const LANE_Y = 370;
const START_Y = 262;

type Words = { en: string; bn: string };
const GATE_INFO: Record<Gate, { x: number; name: Words; open: Words; closed: Words; above: boolean }> = {
  functionality: { x: 350, above: false, name: { en: "functionality", bn: "ফাংশনালিটি" }, open: { en: "can send", bn: "পাঠাতে পারে" }, closed: { en: "read only", bn: "শুধু পড়া" } },
  permissions: { x: 245, above: true, name: { en: "permissions", bn: "পারমিশন" }, open: { en: "write scope", bn: "write স্কোপ" }, closed: { en: "read-only scope", bn: "read-only স্কোপ" } },
  autonomy: { x: 160, above: false, name: { en: "autonomy", bn: "স্বাধীনতা" }, open: { en: "sends alone", bn: "নিজে পাঠায়" }, closed: { en: "user presses Send", bn: "ইউজার Send চাপে" } },
};

const SWITCHES: readonly { gate: Gate; en: string; bn: string }[] = [
  { gate: "functionality", en: "Less functionality", bn: "কম ফাংশনালিটি" },
  { gate: "permissions", en: "Fewer permissions", bn: "কম পারমিশন" },
  { gate: "autonomy", en: "Less autonomy", bn: "কম স্বাধীনতা" },
];

/** One gate on the lane: open (a gap) or closed (a solid bar). */
function GateBar({ x, closed }: { x: number; closed: boolean }) {
  if (closed) return <rect x={x - 5} y={LANE_Y - 20} width={10} height={40} rx={3} fill="#4f9a58" stroke="#1d1b18" strokeWidth={2} />;
  return (
    <g fill="#d0683a" stroke="#1d1b18" strokeWidth={2}>
      <rect x={x - 5} y={LANE_Y - 22} width={10} height={11} rx={3} />
      <rect x={x - 5} y={LANE_Y + 11} width={10} height={11} rx={3} />
    </g>
  );
}

/** The email assistant, the hostile email, and 3 gates between private mail and the attacker. */
export function AiSecurityStage({ step, reduced, onLive }: StageProps) {
  const [fixes, setFixes] = useState<Fixes>(DEFAULT_FIXES);
  const eff = fixesAt(step, fixes);
  const shown = gatesShown(step);
  const leaked = mailLeaked(step, fixes) > 0;
  const stopAt = firstClosed(step, fixes);
  const attack = step >= 1;
  const label = useBn("An email assistant, a hostile email, and three gates that decide if private mail leaks", "একটা ইমেইল অ্যাসিস্ট্যান্ট, একটা বিপজ্জনক ইমেইল, আর তিনটা গেট যা ঠিক করে ব্যক্তিগত মেইল ফাঁস হবে কি না");
  const group = useBn("Fixes", "ফিক্স");
  const switchLabels = [useBn(SWITCHES[0].en, SWITCHES[0].bn), useBn(SWITCHES[1].en, SWITCHES[1].bn), useBn(SWITCHES[2].en, SWITCHES[2].bn)];

  // The way out: down from the assistant, then left along the lane. A dot stops at the first closed gate.
  const endX = stopAt >= 0 ? GATE_INFO[GATES[stopAt]].x + 14 : 110;
  const dotPath = stopAt >= 0 ? `M400 ${START_Y}L400 ${LANE_Y}L${endX} ${LANE_Y}` : `M400 ${START_Y}L400 ${LANE_Y}L110 ${LANE_Y}L110 250`;
  const lanePath = `M400 ${START_Y}L400 ${LANE_Y}L110 ${LANE_Y}L110 250`;
  const showDot = !reduced && step >= 4;

  const a1: readonly [number, number] = [ATTACKER.x + 92, ATTACKER.y + 4];
  const b1: readonly [number, number] = [ASSISTANT.x - ASSISTANT.w - 10, ASSISTANT.y];
  const a2: readonly [number, number] = [INBOX.x - INBOX.w - 10, INBOX.y];
  const b2: readonly [number, number] = [ASSISTANT.x + ASSISTANT.w + 10, ASSISTANT.y];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={ATTACKER.x} y={ATTACKER.y + 28} w={104} active={attack} />
        <Tile x={ASSISTANT.x} y={ASSISTANT.y + ASSISTANT.w * 0.75} w={ASSISTANT.w * 1.55} active />
        <Tile x={INBOX.x} y={INBOX.y + INBOX.w * 0.75} w={INBOX.w * 1.55} active={step === 0} />

        <Link id="ais-inbox" from={a2} to={b2} state="response" bend={0} />
        <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en="reads mail" bn="মেইল পড়ে" tone="green" />
        {attack ? <Link id="ais-hostile" from={a1} to={b1} state="request" bend={0} /> : null}
        {attack ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 28} en="hostile email" bn="বিপজ্জনক ইমেইল" /> : null}

        <IsoLaptop x={ATTACKER.x} y={ATTACKER.y} active={attack} />
        <Pill x={ATTACKER.x} y={72} en="attacker" bn="আক্রমণকারী" />

        <IsoCube x={ASSISTANT.x} y={ASSISTANT.y} w={ASSISTANT.w} tone="yellow" icon="user" active lines={[<SvgT key="a" en="Assistant" bn="অ্যাসিস্ট্যান্ট" />]} />
        <Pill className="dts-hop" x={ASSISTANT.x} y={ASSISTANT.y - ASSISTANT.w * 1.155 - 18} en={leaked ? "obeys the email" : attack ? "reads hidden orders" : "writes a summary"} bn={leaked ? "ইমেইলের কথা মানে" : attack ? "লুকানো নির্দেশ পড়ে" : "সারাংশ লেখে"} tone={leaked ? "paper" : "green"} />

        <IsoCube x={INBOX.x} y={INBOX.y} w={INBOX.w} tone="blue" icon="db" lines={[<SvgT key="a" en="Inbox" bn="ইনবক্স" />]} />
        <Pill className="dts-hop" x={INBOX.x} y={INBOX.y - INBOX.w * 1.155 - 18} en="private mail" bn="ব্যক্তিগত মেইল" />

        {shown > 0 ? (
          <g>
            <path d={lanePath} fill="none" stroke={leaked ? "#d0683a" : "#c6bbac"} strokeWidth={leaked ? 3 : 2} strokeDasharray={leaked ? undefined : "5 6"} strokeLinecap="round" strokeLinejoin="round" markerEnd={`url(#dts-arrow-${leaked ? "rust" : "faint"})`} style={reduced ? undefined : { transition: "stroke 300ms ease" }} />
            <Pill className="dts-hop" x={520} y={LANE_Y} en={step >= 6 ? "checks outside the model" : "forward path"} bn={step >= 6 ? "চেক মডেলের বাইরে" : "ফরোয়ার্ডের পথ"} tone={step >= 6 ? "green" : "paper"} />
            {GATES.slice(0, shown).map((g) => {
              const info = GATE_INFO[g];
              const closed = eff[g];
              return (
                <g key={g}>
                  <GateBar x={info.x} closed={closed} />
                  <text x={info.x} y={LANE_Y + 36} textAnchor="middle" fontSize="11" fontWeight="700" fill="#34302b">
                    <SvgT en={info.name.en} bn={info.name.bn} />
                  </text>
                  <Pill className="dts-hop" x={info.x} y={info.above ? LANE_Y - 36 : LANE_Y + 62} en={closed ? info.closed.en : info.open.en} bn={closed ? info.closed.bn : info.open.bn} tone={closed ? "green" : "paper"} />
                </g>
              );
            })}
            {stopAt >= 0 && step >= 4 ? (
              <g stroke="#4f9a58" strokeWidth={4} strokeLinecap="round">
                <path d={`M${endX + 24} ${LANE_Y - 8}l10 16M${endX + 34} ${LANE_Y - 8}l-10 16`} stroke="#d0683a" />
              </g>
            ) : null}
            {showDot ? <Traveller path={dotPath} colour="#d0683a" /> : null}
            {leaked ? <Pill className="dts-hop" x={215} y={298} en="private mail arrives" bn="ব্যক্তিগত মেইল পৌঁছায়" /> : null}
            {step >= 5 && stopAt >= 0 ? <Pill className="dts-hop" x={215} y={298} en="stays home" bn="বাইরে যায় না" tone="green" /> : null}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {SWITCHES.map((s, i) => (
          <button
            key={s.gate}
            type="button"
            className="btn btn-outline"
            aria-pressed={fixes[s.gate]}
            aria-label={switchLabels[i]}
            onClick={() => {
              const next = { ...fixes, [s.gate]: !fixes[s.gate] };
              setFixes(next);
              onLive(next);
            }}
          >
            <T en={s.en} bn={s.bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
