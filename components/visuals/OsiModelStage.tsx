"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { GROUPS, LAYERS, FAIL_STEP, INTERNET_STEP, PEER_STEP, barLabel, barsFor, checkNumber, failBar, focusLayers, walkState, type Bar, type GroupId, type Model } from "@/lib/visuals/osi-model";
import { Glyph, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

/** Geometry of a stack of bars: a bar is a front face, a top face and a right face. */
const TOP = 70;
const PITCH = 44;
const BW = 150;
const DEPTH = 14;
const SENDER_X = 60;
const RECEIVER_X = 590;
const MID_X = 400;
const LINK_FROM = SENDER_X + BW + DEPTH + 8;
const LINK_TO = RECEIVER_X - 8;

const TONE: Record<GroupId, string> = { application: "blue", transport: "yellow", internet: "violet", link: "green" };

const barHeight = (bar: Bar) => PITCH * bar.span - 12;
const barTop = (bar: Bar) => TOP + bar.slot * PITCH;
const barCentre = (bar: Bar) => barTop(bar) + barHeight(bar) / 2;
/** The middle of the one-slot row of a layer (7 is slot 0). */
const slotY = (layerNo: number) => TOP + (7 - layerNo) * PITCH + 16;

/** The path of one straight link in the middle column. */
const straight = (y: number) => linkPath([LINK_FROM, y], [LINK_TO, y], 0);

/** One stack of bars for a computer. */
function stack(opts: { x: number; model: Model; step: number; dim: boolean; side: "sender" | "receiver" }) {
  const { x, model, step, dim, side } = opts;
  const focus = focusLayers(step);
  const walking = step === FAIL_STEP;
  return (
    <g opacity={dim ? 0.38 : 1}>
      {barsFor(model).map((bar) => {
        const y = barTop(bar);
        const h = barHeight(bar);
        const inFocus = bar.layers.some((l) => focus.includes(l));
        const state = walkState(model, bar);
        const faded = side === "sender" && ((focus.length > 0 && !inFocus) || (walking && state === "unchecked"));
        const failing = walking && side === "sender" && state === "fail";
        const fill = step >= INTERNET_STEP ? `url(#dts-${TONE[bar.group]})` : "#fffaf2";
        const label = barLabel(bar);
        return (
          <g key={bar.id} opacity={faded ? 0.5 : 1}>
            <polygon points={`${x + BW},${y} ${x + BW + DEPTH},${y - 8} ${x + BW + DEPTH},${y + h - 8} ${x + BW},${y + h}`} fill="#503c23" fillOpacity={0.28} stroke="#46413b" strokeWidth={1.6} strokeLinejoin="round" />
            <polygon points={`${x},${y} ${x + DEPTH},${y - 8} ${x + BW + DEPTH},${y - 8} ${x + BW},${y}`} fill="#ffffff" fillOpacity={0.9} stroke="#46413b" strokeWidth={1.6} strokeLinejoin="round" />
            <rect x={x} y={y} width={BW} height={h} rx={3} fill={fill} stroke={failing ? "#d0683a" : "#46413b"} strokeWidth={failing ? 4 : inFocus ? 3.2 : 2.2} />
            <text x={x + BW / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={800} fill="#1d1b18">
              <SvgT en={label.en} bn={label.bn} />
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Two stacks of layers, the middle column for notes and links, and a switch for the model. */
export function OsiModelStage({ step, reduced, onLive }: StageProps) {
  const [model, setModel] = useState<Model>("osi");
  const label = useBn("The OSI layers on two computers, with the Internet model and a failing layer", "দুটি কম্পিউটারে OSI লেয়ার, Internet মডেল এবং একটি ব্যর্থ লেয়ার");
  const groupLabel = useBn("Model", "মডেল");
  const osiLabel = useBn("OSI, 7 layers", "OSI, 7 লেয়ার");
  const internetLabel = useBn("Internet, 4 layers", "Internet, 4 লেয়ার");

  const focus = focusLayers(step);
  const bars = barsFor(model);
  const peers = step === PEER_STEP;
  const walking = step === FAIL_STEP;
  const wire = step === 3;
  const transportBar = bars.find((b) => b.layers.includes(4)) as Bar;
  const fail = failBar(model);
  const wirePath = straight(slotY(1));
  const peerPath = straight(barCentre(transportBar));
  const senderActive = (step >= 1 && step <= 3) || walking || step >= PEER_STEP;
  const receiverActive = peers || step === INTERNET_STEP;
  const receiverDim = step < PEER_STEP || walking;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 490" fontFamily="inherit">
        <IsoDefs />
        <Tile x={SENDER_X + BW / 2 + 6} y={392} w={128} active={senderActive && !receiverActive} />
        <Tile x={RECEIVER_X + BW / 2 + 6} y={392} w={128} active={receiverActive} />

        {stack({ x: SENDER_X, model, step, dim: false, side: "sender" })}
        {stack({ x: RECEIVER_X, model, step, dim: receiverDim, side: "receiver" })}

        <Pill x={SENDER_X + BW / 2 + 6} y={462} en="your computer" bn="আপনার কম্পিউটার" tone="green" />
        <Pill x={RECEIVER_X + BW / 2 + 6} y={462} en="the server" bn="সার্ভার" tone="green" />

        {focus.map((no) => {
          if (wire && no === 1) return null;
          const layer = LAYERS.find((l) => l.no === no)!;
          return <Pill key={no} className="dts-hop" x={MID_X} y={slotY(no)} en={layer.job.en} bn={layer.job.bn} />;
        })}

        {wire ? (
          <g>
            <Link id="osi-wire" from={[LINK_FROM, slotY(1)]} to={[LINK_TO, slotY(1)]} state="request" bend={0} />
            {!reduced ? <Traveller path={wirePath} /> : null}
            <Pill className="dts-hop" x={MID_X} y={slotY(1)} en="the signal on cable or air" bn="ক্যাবল বা বাতাসে সিগন্যাল" />
          </g>
        ) : null}

        {peers
          ? bars.map((bar) => {
              const isTransport = bar.id === transportBar.id;
              const y = barCentre(bar);
              return <Link key={bar.id} id={`osi-peer-${bar.id}`} from={[LINK_FROM, y]} to={[LINK_TO, y]} state={isTransport ? "request" : "idle"} bend={0} />;
            })
          : null}
        {peers && !reduced ? <Traveller path={peerPath} /> : null}
        {peers ? <Pill className="dts-hop" x={MID_X} y={barCentre(transportBar)} en="peer to peer" bn="পিয়ার ↔ পিয়ার" tone="green" /> : null}

        {step === INTERNET_STEP
          ? barsFor("internet").map((bar) => <Pill key={bar.id} className="dts-hop" x={MID_X} y={barCentre(bar)} en={GROUPS.find((g) => g.id === bar.group)!.name.en} bn={GROUPS.find((g) => g.id === bar.group)!.name.bn} />)
          : null}

        {walking
          ? bars.map((bar) => {
              const state = walkState(model, bar);
              const y = barCentre(bar);
              return (
                <g key={bar.id}>
                  {state === "ok" ? <Glyph name="tick" x={36} y={y} size={22} colour="#4f9a58" /> : null}
                  {state === "fail" ? <path d={`M28 ${y - 8}L44 ${y + 8}M44 ${y - 8}L28 ${y + 8}`} stroke="#d0683a" strokeWidth={3.5} strokeLinecap="round" /> : null}
                  {state === "ok" ? <Pill className="dts-hop" x={MID_X} y={y} en={`check ${checkNumber(model, bar)}: ok`} bn={`পরীক্ষা ${checkNumber(model, bar)}: ঠিক`} tone="green" /> : null}
                  {state === "fail" ? <Pill className="dts-hop" x={MID_X} y={y} en={`check ${checkNumber(model, fail)}: fails here`} bn={`পরীক্ষা ${checkNumber(model, fail)}: এখানে ব্যর্থ`} /> : null}
                </g>
              );
            })
          : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <button type="button" className="btn btn-outline" aria-pressed={model === "osi"} aria-label={osiLabel} onClick={() => { setModel("osi"); onLive("osi"); }}>
          <T en="OSI · 7 layers" bn="OSI · 7 লেয়ার" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={model === "internet"} aria-label={internetLabel} onClick={() => { setModel("internet"); onLive("internet"); }}>
          <T en="Internet · 4 layers" bn="Internet · 4 লেয়ার" />
        </button>
      </div>
    </div>
  );
}
