"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_FORMAT, gatesAt, isBlocked, NODE_IDS, PHONE_FORMAT, PHONE_HZ, reachedCount, type NodeId } from "@/lib/visuals/voice-and-avatars-consent";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const LAPTOP = { x: 95, y: 310 };
const POS: Record<Exclude<NodeId, "request">, Place> = {
  verify: { x: 250, y: 200, w: 46, tone: "violet", icon: "user", face: [{ en: "Verify", bn: "যাচাই" }, { en: "owner", bn: "মালিক" }] },
  consent: { x: 420, y: 300, w: 46, tone: "yellow", icon: "tick", face: [{ en: "Consent", bn: "সম্মতি" }, { en: "video", bn: "ভিডিও" }] },
  model: { x: 580, y: 170, w: 50, tone: "blue", icon: "server", face: [{ en: "TTS", bn: "TTS" }, { en: "model", bn: "মডেল" }] },
  publish: { x: 705, y: 360, w: 46, tone: "green", icon: "globe", face: [{ en: "Publish", bn: "প্রকাশ" }, { en: "waiting", bn: "অপেক্ষা" }] },
};

const CENTRE = (id: NodeId): readonly [number, number] => (id === "request" ? [LAPTOP.x, LAPTOP.y - 18] : [POS[id].x, POS[id].y]);
/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(id: NodeId, toward: readonly [number, number]): readonly [number, number] {
  const [cx, cy] = CENTRE(id);
  const r = id === "request" ? 66 : POS[id].w + 12;
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((cx + (dx / len) * r) * 100) / 100, Math.round((cy + (dy / len) * r) * 100) / 100];
}

/** A red label that hangs off a cube. (x, y) is the centre. */
function Badge({ x, y, en, bn }: { x: number; y: number; en: string; bn: string }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  return (
    <g className="dts-hop">
      <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill="#d0683a" stroke="#1d1b18" strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fffaf2">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** One box of the row of checks at the bottom. */
function GateBox({ x, passed, blocked, mark, en, bn }: { x: number; passed: boolean; blocked: boolean; mark: string; en: string; bn: string }) {
  const fill = blocked ? "#d0683a" : passed ? "#cfe3b2" : "#fffaf2";
  return (
    <g>
      <rect x={x} y={452} width={96} height={30} rx={8} fill={fill} stroke={passed || blocked ? "#1d1b18" : "#c6bbac"} strokeWidth={2} strokeDasharray={passed || blocked ? undefined : "4 4"} />
      <text x={x + 48} y={472} textAnchor="middle" fontSize="12" fontWeight="700" fill={blocked ? "#fffaf2" : "#1d1b18"}>
        <SvgT en={`${mark} ${en}`} bn={`${mark} ${bn}`} />
      </text>
    </g>
  );
}

/** The request path with the consent gate and a switch for consent given or not. */
export function VoiceAndAvatarsConsentStage({ step, reduced, onLive }: StageProps) {
  const [consent, setConsent] = useState(true);
  const reached = reachedCount(step, consent);
  const blocked = isBlocked(step, consent);
  const gates = gatesAt(step, consent);
  const done = step >= 6 && consent;
  const label = useBn(
    blocked ? "Voice clone request stopped at the consent check" : "Voice clone request moving through the checks",
    blocked ? "ভয়েস ক্লোনের অনুরোধ সম্মতির চেকে থেমে গেছে" : "ভয়েস ক্লোনের অনুরোধ চেকগুলোর ভেতর দিয়ে এগোচ্ছে",
  );
  const group = useBn("Consent", "সম্মতি");
  const givenText = useBn("Consent given", "সম্মতি দেওয়া আছে");
  const noneText = useBn("No consent", "সম্মতি নেই");

  const ids = NODE_IDS;
  const faceTwo = (id: Exclude<NodeId, "request">): { en: string; bn: string } => {
    if (id !== "publish") return POS[id].face[1];
    if (done) return { en: "live", bn: "চালু" };
    if (blocked) return { en: "stopped", bn: "থামানো" };
    return POS.publish.face[1];
  };
  const modelNote = (): { en: string; bn: string; tone: "paper" | "green" } | null => {
    if (blocked && step >= 3) return { en: "never starts", bn: "শুরুই হয় না", tone: "paper" };
    if (!consent || step < 3) return null;
    if (step >= 5) return { en: "AI voice", bn: "AI ভয়েস", tone: "green" };
    return { en: "audio made", bn: "অডিও তৈরি", tone: "paper" };
  };
  const note = modelNote();

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={reached === 1} />
        {ids.slice(1).map((id, k) => {
          const place = POS[id as Exclude<NodeId, "request">];
          return <Tile key={id} x={place.x} y={place.y + place.w * 0.75} w={place.w * 1.55} active={k + 1 === reached - 1 && !done} />;
        })}

        {ids.slice(1).map((id, k) => {
          const from = ids[k] as NodeId;
          const i = k + 1;
          const stopped = !consent && i >= 3;
          const isReached = i < reached;
          const a = anchor(from, CENTRE(id));
          const b = anchor(id, CENTRE(from));
          const state = stopped ? "skipped" : !isReached ? "idle" : done ? "response" : "request";
          const path = linkPath(a, b);
          const showDot = !reduced && isReached && !stopped && (done || i === reached - 1);
          return (
            <g key={id}>
              <Link id={`vac-link-${id}`} from={a} to={b} state={state} />
              {showDot ? <Traveller path={path} colour={done ? "#4f9a58" : "#d0683a"} /> : null}
            </g>
          );
        })}

        {blocked ? (
          <g>
            <circle cx={500} cy={235} r={13} fill="#d0683a" stroke="#1d1b18" strokeWidth="2" />
            <path d="M494.5 229.5L505.5 240.5M505.5 229.5L494.5 240.5" stroke="#fffaf2" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={reached === 1} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="requester" bn="অনুরোধকারী" tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={LAPTOP.x + 20} y={222} en="clone this voice" bn="এই ভয়েস ক্লোন করুন" /> : null}

        {ids.slice(1).map((id, k) => {
          const place = POS[id as Exclude<NodeId, "request">];
          const i = k + 1;
          const isReached = i < reached;
          const two = faceTwo(id as Exclude<NodeId, "request">);
          return (
            <IsoCube
              key={id}
              x={place.x}
              y={place.y}
              w={place.w}
              tone={place.tone}
              icon={place.icon}
              active={i === reached - 1 && !done}
              dim={!isReached}
              lines={[<SvgT key="a" en={place.face[0].en} bn={place.face[0].bn} />, <SvgT key="b" en={two.en} bn={two.bn} />]}
            />
          );
        })}

        {gates.verified ? <Pill className="dts-hop" x={POS.verify.x} y={POS.verify.y - POS.verify.w * 1.155 - 18} en="owner verified" bn="মালিক যাচাই" tone="green" /> : null}
        {blocked ? (
          <g>
            <Badge x={POS.consent.x} y={POS.consent.y + POS.consent.w * 1.155 + 22} en="blocked: no consent" bn="আটকানো: সম্মতি নেই" />
            <Pill className="dts-hop" x={POS.consent.x} y={POS.consent.y + POS.consent.w * 1.155 + 54} en="no audio is made" bn="অডিও তৈরি হয় না" />
          </g>
        ) : gates.consent ? (
          <Pill className="dts-hop" x={POS.consent.x} y={POS.consent.y + POS.consent.w * 1.155 + 22} en="consent recorded" bn="সম্মতি রেকর্ড" tone="green" />
        ) : null}

        {consent && step === 4 ? (
          <g>
            <Pill className="dts-hop" x={POS.model.x} y={62} en={`phone: ${PHONE_FORMAT} ${PHONE_HZ / 1000} kHz`} bn={`ফোন: ${PHONE_FORMAT} ${PHONE_HZ / 1000} kHz`} />
            <Pill className="dts-hop" x={POS.model.x} y={94} en={`default: ${DEFAULT_FORMAT}`} bn={`ডিফল্ট: ${DEFAULT_FORMAT}`} tone="green" />
          </g>
        ) : null}
        {consent && step >= 5 ? <Pill className="dts-hop" x={POS.model.x} y={94} en={`format: ${DEFAULT_FORMAT}`} bn={`ফরম্যাট: ${DEFAULT_FORMAT}`} /> : null}
        {note ? <Pill className="dts-hop" x={578} y={256} en={note.en} bn={note.bn} tone={note.tone} /> : null}
        {done ? <Pill className="dts-hop" x={POS.publish.x} y={POS.publish.y + POS.publish.w * 1.155 + 22} en="public · labelled" bn="প্রকাশ · লেবেলসহ" tone="green" /> : null}

        <text x={40} y={442} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="checks" bn="চেক" />
        </text>
        <GateBox x={40} passed={gates.verified} blocked={false} mark={gates.verified ? "✓" : "–"} en="verify" bn="যাচাই" />
        <GateBox x={146} passed={gates.consent} blocked={blocked} mark={gates.consent ? "✓" : blocked ? "✗" : "–"} en="consent" bn="সম্মতি" />
        <GateBox x={252} passed={gates.label} blocked={false} mark={gates.label ? "✓" : "–"} en="label" bn="লেবেল" />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={consent} aria-label={givenText} onClick={() => { setConsent(true); onLive(true); }}>
          <T en="Consent given" bn="সম্মতি দেওয়া আছে" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!consent} aria-label={noneText} onClick={() => { setConsent(false); onLive(false); }}>
          <T en="No consent" bn="সম্মতি নেই" />
        </button>
      </div>
    </div>
  );
}
