"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { HOP_MS, couplings, latencyMs, pathFor, reachedCount, type Mode, type TierId } from "@/lib/visuals/n-tier";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; tone: Tone; w: number; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const POS: Record<TierId, Place> = {
  web: { icon: "globe", x: 270, y: 190, tone: "blue", w: 58, face: [{ en: "Web", bn: "ওয়েব" }, { en: "tier", bn: "টায়ার" }] },
  middle: { icon: "server", x: 450, y: 370, tone: "yellow", w: 58, face: [{ en: "Middle", bn: "মিডল" }, { en: "tier", bn: "টায়ার" }] },
  data: { icon: "db", x: 660, y: 190, tone: "green", w: 58, face: [{ en: "Data", bn: "ডেটা" }, { en: "tier", bn: "টায়ার" }] },
};
const LAPTOP = { x: 105, y: 400 };
const LAPTOP_C: readonly [number, number] = [LAPTOP.x, LAPTOP.y - 20];

const r2 = (n: number) => Math.round(n * 100) / 100;

/** A link between two shapes, starting and ending on their edges. */
function edge(a: readonly [number, number], ra: number, b: readonly [number, number], rb: number): readonly [readonly [number, number], readonly [number, number]] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  return [
    [r2(a[0] + (dx / len) * ra), r2(a[1] + (dy / len) * ra)],
    [r2(b[0] - (dx / len) * rb), r2(b[1] - (dy / len) * rb)],
  ];
}
function midOf(p: readonly [readonly [number, number], readonly [number, number]]): readonly [number, number] {
  const [a, b] = p;
  return [r2((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09), r2((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
}

const C = (id: TierId): readonly [number, number] => [POS[id].x, POS[id].y];
const R = POS.web.w + 10;
const L_IN = edge(LAPTOP_C, 62, C("web"), R);
const L_WM = edge(C("web"), R, C("middle"), R);
const L_MD = edge(C("middle"), R, C("data"), R);
const L_WD = edge(C("web"), R, C("data"), R);

type LinkState = "idle" | "request" | "response" | "skipped";

/** The path of one request through the tiers, with a switch for the strict or the relaxed model. */
export function NTierStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("strict");
  const strict = mode === "strict";
  const path = pathFor(mode);
  const reached = reachedCount(step, mode);
  const returning = step >= 3;
  const dataReached = reached >= path.length;
  const middleReached = strict && reached >= 2;
  const coupled = couplings(mode);
  const label = useBn("A request going down the web, middle and data tiers and back", "ওয়েব, মিডল ও ডেটা টায়ার দিয়ে নিচে গিয়ে ফিরে আসা একটা অনুরোধ");
  const group = useBn("Communication model", "যোগাযোগ মডেল");
  const strictLabel = useBn("Strict", "স্ট্রিক্ট (strict)");
  const relaxedLabel = useBn("Relaxed", "রিল্যাক্সড (relaxed)");

  const dotState: LinkState = returning ? "response" : "request";
  const inState: LinkState = dotState;
  const wmState: LinkState = !strict ? "skipped" : reached >= 2 ? dotState : "idle";
  const mdState: LinkState = !strict ? "skipped" : reached >= 3 ? dotState : "idle";
  const showBypass = !strict || step >= 4;
  const wdState: LinkState = strict ? "skipped" : reached >= 2 ? dotState : "idle";

  const dotIn = !reduced && (returning || reached === 1);
  const dotWm = !reduced && strict && reached >= 2 && (returning || reached === 2);
  const dotMd = !reduced && strict && reached >= 3;
  const dotWd = !reduced && !strict && reached >= 2;

  const pillIn = L_IN;
  const midWm = midOf(L_WM);
  const midMd = midOf(L_MD);
  const midWd = midOf(L_WD);
  const hopMs = `${HOP_MS} ms`;

  const webNote = step >= 6
    ? { en: `coupled: ${coupled} ${coupled === 1 ? "tier" : "tiers"}`, bn: `কাপলিং: ${coupled} টায়ার` }
    : { en: "shows question page", bn: "প্রশ্নের পাতা দেখায়" };
  const middleNote = strict
    ? step >= 5
      ? { en: "pass-through: +1 hop", bn: "শুধু পাঠালে: +1 হপ" }
      : middleReached
        ? { en: "checks · scores", bn: "যাচাই · স্কোর" }
        : null
    : step >= 1
      ? { en: "skipped", bn: "বাদ দেওয়া হয়েছে" }
      : null;
  const dataNote = dataReached ? { en: "stores results", bn: "ফলাফল জমা রাখে" } : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={reached === 1 && !returning} />
        {(Object.keys(POS) as TierId[]).map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + POS[id].w * 0.75} w={POS[id].w * 1.55} active={path[reached - 1] === id && !returning} />
        ))}

        <Link id="ntier-link-in" from={L_IN[0]} to={L_IN[1]} state={inState} />
        <Link id="ntier-link-web-middle" from={L_WM[0]} to={L_WM[1]} state={wmState} />
        <Link id="ntier-link-middle-data" from={L_MD[0]} to={L_MD[1]} state={mdState} />
        {showBypass ? <Link id="ntier-link-web-data" from={L_WD[0]} to={L_WD[1]} state={wdState} /> : null}
        {dotIn ? <Traveller path={linkPath(pillIn[0], pillIn[1])} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}
        {dotWm ? <Traveller path={linkPath(L_WM[0], L_WM[1])} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}
        {dotMd ? <Traveller path={linkPath(L_MD[0], L_MD[1])} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}
        {dotWd ? <Traveller path={linkPath(L_WD[0], L_WD[1])} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}

        {strict && reached >= 2 ? <Pill className="dts-hop" x={midWm[0]} y={midWm[1]} en={hopMs} bn={hopMs} /> : null}
        {strict && reached >= 3 ? <Pill className="dts-hop" x={midMd[0]} y={midMd[1]} en={hopMs} bn={hopMs} /> : null}
        {!strict && reached >= 2 ? <Pill className="dts-hop" x={midWd[0]} y={midWd[1]} en={hopMs} bn={hopMs} /> : null}
        {strict && step >= 4 ? <Pill className="dts-hop" x={midWd[0]} y={midWd[1]} en="not allowed" bn="অনুমতি নেই" /> : null}
        {step >= 5 ? <Pill className="dts-hop" x={465} y={140} en={`total ${latencyMs(mode)} ms`} bn={`মোট ${latencyMs(mode)} ms`} tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={reached === 1 && !returning} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="student" bn="শিক্ষার্থী" tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={LAPTOP.x + 20} y={LAPTOP.y - 120} en="Submit" bn="জমা দিন · Submit" /> : null}

        <g>
          <IsoCube x={POS.web.x} y={POS.web.y} w={POS.web.w} tone={POS.web.tone} icon={POS.web.icon} active={reached === 1 && !returning} lines={POS.web.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
          <Pill className="dts-hop" x={POS.web.x} y={POS.web.y - POS.web.w * 1.155 - 18} en={webNote.en} bn={webNote.bn} />
        </g>
        <g>
          <IsoCube x={POS.middle.x} y={POS.middle.y} w={POS.middle.w} tone={POS.middle.tone} icon={POS.middle.icon} active={middleReached && reached === 2 && !returning} dim={!middleReached} lines={POS.middle.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
          {middleNote ? <Pill className="dts-hop" x={POS.middle.x} y={POS.middle.y + POS.middle.w * 1.155 + 22} en={middleNote.en} bn={middleNote.bn} /> : null}
        </g>
        <g>
          <IsoCube x={POS.data.x} y={POS.data.y} w={POS.data.w} tone={POS.data.tone} icon={POS.data.icon} active={dataReached && reached === path.length && step === 2} dim={!dataReached} lines={POS.data.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
          {dataNote ? <Pill className="dts-hop" x={POS.data.x} y={POS.data.y - POS.data.w * 1.155 - 18} en={dataNote.en} bn={dataNote.bn} tone="green" /> : null}
        </g>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={strict} aria-label={strictLabel} onClick={() => { setMode("strict"); onLive("strict"); }}>
          <T en="Strict" bn="স্ট্রিক্ট (strict)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!strict} aria-label={relaxedLabel} onClick={() => { setMode("relaxed"); onLive("relaxed"); }}>
          <T en="Relaxed" bn="রিল্যাক্সড (relaxed)" />
        </button>
      </div>
    </div>
  );
}
