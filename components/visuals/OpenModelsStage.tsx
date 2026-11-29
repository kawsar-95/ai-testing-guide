"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { FAKE_NAMES, LEAVE_STEP, LOCAL_URL, SIGN_IN_STEP, leavingSoFar, usesCloud, weightsInUse } from "@/lib/visuals/open-models";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 120, y: 320 };
const OLLAMA = { x: 320, y: 250, w: 54 };
const WEIGHTS = { x: 470, y: 370, w: 50 };
const CLOUD = { x: 690, y: 170, w: 54 };
const BOX = { x: 20, y: 50, w: 550, h: 430 };

type Pt = readonly [number, number];
const L1: readonly [Pt, Pt] = [[198, 290], [262, 264]];
const L2: readonly [Pt, Pt] = [[368, 292], [432, 330]];
const L3: readonly [Pt, Pt] = [[372, 232], [632, 180]];

function midOf(a: Pt, b: Pt): Pt {
  return [Math.round((a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.09), Math.round((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
}

/** One test request: a script, Ollama with weights on disk, and a cloud model outside the dashed box. */
export function OpenModelsStage({ step, reduced, onLive }: StageProps) {
  const [cloud, setCloud] = useState(false);
  const cloudOn = usesCloud(step, cloud);
  const leaving = step >= LEAVE_STEP && cloud;
  const sent = leavingSoFar(step, cloud);
  const weightsOn = weightsInUse(step, cloud);
  const signedStep = step >= SIGN_IN_STEP;

  const label = useBn("Test request to a local model, and whether data leaves the machine", "লোকাল মডেলে টেস্ট অনুরোধ, আর ডেটা মেশিনের বাইরে যায় কি না");
  const group = useBn("Where the model runs", "মডেল কোথায় চলে");
  const onDisk = useBn("Weights on disk", "ডিস্কে weight");
  const viaCloud = useBn("Cloud sign-in", "ক্লাউড সাইন ইন");

  const l1State = step === 0 ? "request" : step === 1 ? "request" : "response";
  const l2State = step < 1 ? "idle" : step === 1 ? "request" : weightsOn ? "response" : "skipped";
  const l3State = cloudOn ? "request" : "skipped";
  const l1Path = linkPath(L1[0], L1[1]);
  const l3Path = linkPath(L3[0], L3[1]);
  const l3Mid = midOf(L3[0], L3[1]);
  const l2Mid = midOf(L2[0], L2[1]);

  const boxStroke = leaving ? "#d0683a" : step >= LEAVE_STEP ? "#4f9a58" : "#46413b";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx="22" fill="#fffaf2" fillOpacity="0.5" stroke={boxStroke} strokeWidth={leaving ? 3.5 : 2.5} strokeDasharray="10 8" />
        <Pill x={110} y={BOX.y} en="your machine" bn="আপনার মেশিন" tone="green" />

        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0 || step === 2} />
        <Tile x={OLLAMA.x} y={OLLAMA.y + OLLAMA.w * 0.75} w={OLLAMA.w * 1.55} active={step === 1} />
        <Tile x={WEIGHTS.x} y={WEIGHTS.y + WEIGHTS.w * 0.75} w={WEIGHTS.w * 1.55} active={step === 1 || step === 4} />
        <Tile x={CLOUD.x} y={CLOUD.y + CLOUD.w * 0.75} w={CLOUD.w * 1.55} active={leaving} />

        <Link id="om-link-script" from={L1[0]} to={L1[1]} state={l1State} />
        <Link id="om-link-weights" from={L2[0]} to={L2[1]} state={l2State} />
        <Link id="om-link-cloud" from={L3[0]} to={L3[1]} state={l3State} />
        {!reduced && step <= 1 ? <Traveller path={l1Path} colour="#d0683a" /> : null}
        {!reduced && step === 2 ? <Traveller path={l1Path} reverse colour="#4f9a58" /> : null}
        {!reduced && step === 1 ? <Traveller path={linkPath(L2[0], L2[1])} colour="#d0683a" /> : null}
        {!reduced && leaving ? <Traveller path={l3Path} colour="#d0683a" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || step === 2} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="test script" bn="টেস্ট স্ক্রিপ্ট" tone="green" />
        {step <= 2 ? <Pill className="dts-hop" x={150} y={200} en={LOCAL_URL} bn={LOCAL_URL} /> : null}
        {step === 3 || step === 4 ? <Pill className="dts-hop" x={150} y={200} en={`${FAKE_NAMES} fake names`} bn={`${FAKE_NAMES}টা নকল নাম`} tone="green" /> : null}

        <IsoCube x={OLLAMA.x} y={OLLAMA.y} w={OLLAMA.w} tone="yellow" icon="server" active={step === 1 || step === 5} lines={[<SvgT key="o" en="Ollama" bn="Ollama" />]} />
        {step >= 2 && step < SIGN_IN_STEP ? <Pill className="dts-hop" x={OLLAMA.x} y={OLLAMA.y + 84} en="no API key" bn="API key নেই" tone="green" /> : null}
        {signedStep ? <Pill className="dts-hop" x={OLLAMA.x} y={OLLAMA.y + 84} en={cloud ? "signed in" : "not signed in"} bn={cloud ? "সাইন ইন করা" : "সাইন ইন নেই"} tone={cloud ? "paper" : "green"} /> : null}

        <IsoCube x={WEIGHTS.x} y={WEIGHTS.y} w={WEIGHTS.w} tone="blue" icon="db" dim={step < 1 || !weightsOn} active={step === 1 || step === 4} lines={[<SvgT key="w" en="Weights" bn="Weight" />]} />
        <Pill x={WEIGHTS.x} y={WEIGHTS.y + 84} en="weights on disk" bn="ডিস্কে weight" />
        {step >= 1 && step <= 1 ? <Pill className="dts-hop" x={l2Mid[0] + 40} y={l2Mid[1] - 30} en="loads" bn="লোড" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={WEIGHTS.x + 10} y={WEIGHTS.y - 84} en="model card" bn="model card" tone="green" /> : null}

        <IsoCube x={CLOUD.x} y={CLOUD.y} w={CLOUD.w} tone="violet" icon="globe" dim={!cloudOn} active={leaving} lines={[<SvgT key="c1" en="Cloud" bn="ক্লাউড" />, <SvgT key="c2" en="model" bn="মডেল" />]} />
        {signedStep ? <Pill className="dts-hop" x={l3Mid[0]} y={l3Mid[1]} en={cloud ? "after sign-in" : "no link"} bn={cloud ? "সাইন ইনের পর" : "লিংক নেই"} tone={cloud ? "paper" : "green"} /> : null}
        {leaving ? <Pill className="dts-hop" x={565} y={130} en="data leaves" bn="ডেটা বাইরে যায়" /> : null}
        {leaving ? <Pill className="dts-hop" x={CLOUD.x} y={CLOUD.y + 90} en={`${sent} requests`} bn={`${sent}টা অনুরোধ`} /> : null}
        {step >= LEAVE_STEP && !cloud ? <Pill className="dts-hop" x={CLOUD.x} y={CLOUD.y + 90} en="0 requests" bn="০টা অনুরোধ" tone="green" /> : null}
        {step >= LEAVE_STEP && !cloud ? <Pill className="dts-hop" x={230} y={BOX.y + BOX.h - 18} en="stays inside the box" bn="বাক্সের ভেতরেই" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!cloud} aria-label={onDisk} onClick={() => { setCloud(false); onLive(false); }}>
          <T en="Weights on disk" bn="ডিস্কে weight" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={cloud} aria-label={viaCloud} onClick={() => { setCloud(true); onLive(true); }}>
          <T en="Cloud sign-in" bn="ক্লাউড সাইন ইন" />
        </button>
      </div>
    </div>
  );
}
