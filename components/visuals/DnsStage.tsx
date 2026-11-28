"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ANSWER, LINK_MS, NODE_IDS, reachedCount, type NodeId } from "@/lib/visuals/dns";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; tone: Tone; w: number; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const POS: Record<Exclude<NodeId, "browser">, Place> = {
  stub: { icon: "server", x: 270, y: 330, tone: "violet", w: 50, face: [{ en: "Stub", bn: "স্টাব" }, { en: "resolver", bn: "রিজলভার" }] },
  recursive: { icon: "server", x: 440, y: 290, tone: "yellow", w: 62, face: [{ en: "Recursive", bn: "রিকার্সিভ" }, { en: "server", bn: "সার্ভার" }] },
  root: { icon: "globe", x: 300, y: 130, tone: "blue", w: 52, face: [{ en: "Root", bn: "রুট" }, { en: "server", bn: "সার্ভার" }] },
  tld: { icon: "globe", x: 540, y: 110, tone: "blue", w: 52, face: [{ en: "“com”", bn: "“com”" }, { en: "server", bn: "সার্ভার" }] },
  auth: { icon: "db", x: 690, y: 250, tone: "green", w: 52, face: [{ en: "example.com", bn: "example.com" }, { en: "server", bn: "সার্ভার" }] },
};
const BROWSER = { x: 105, y: 400 };

const CENTRE = (id: NodeId): readonly [number, number] => (id === "browser" ? [BROWSER.x, BROWSER.y - 20] : [POS[id].x, POS[id].y]);
/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(id: NodeId, toward: readonly [number, number]): readonly [number, number] {
  const [cx, cy] = CENTRE(id);
  const r = id === "browser" ? 62 : POS[id].w + 10;
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [cx + (dx / len) * r, cy + (dy / len) * r];
}

const BROWSER_NAME = { en: "you · browser", bn: "আপনি · ব্রাউজার" };

/** What each node says at this step, in the selected case. */
function note(id: NodeId, step: number, cached: boolean): { en: string; bn: string } | null {
  if (id === "recursive") {
    if (step < 2) return null;
    if (cached) return { en: `cache hit · A ${ANSWER}`, bn: `ক্যাশে আছে · A ${ANSWER}` };
    return step >= 6 ? { en: "cached for the TTL", bn: "TTL পর্যন্ত ক্যাশে" } : { en: "cache miss", bn: "ক্যাশে নেই" };
  }
  if (cached) return null;
  if (id === "root" && step >= 3) return { en: "points to “com”", bn: "“com”-এর দিকে" };
  if (id === "tld" && step >= 4) return { en: "points to “example.com”", bn: "“example.com”-এর দিকে" };
  if (id === "auth" && step >= 5) return { en: `A ${ANSWER}`, bn: `A ${ANSWER}` };
  return null;
}

/** The path of one lookup, with a switch for a cached or a not cached answer. */
export function DnsStage({ step, reduced, onLive }: StageProps) {
  const [cached, setCached] = useState(false);
  const reached = reachedCount(step, cached);
  const returning = step >= 6;
  const label = useBn("DNS lookup path from the browser to the answer", "ব্রাউজার থেকে উত্তর পর্যন্ত DNS লুকআপের পথ");
  const cacheGroup = useBn("Cache", "ক্যাশ");
  const notCached = useBn("Not cached", "ক্যাশে নেই");
  const yesCached = useBn("Cached", "ক্যাশে আছে");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={BROWSER.x} y={BROWSER.y + 28} w={104} active={reached === 1 && !returning} />
        {NODE_IDS.slice(1).map((id, k) => {
          const place = POS[id as Exclude<NodeId, "browser">];
          return <Tile key={id} x={place.x} y={place.y + place.w * 0.75} w={place.w * 1.55} active={k + 1 === reached - 1 && !returning} />;
        })}
        {NODE_IDS.slice(1).map((id, k) => {
          const from = NODE_IDS[k];
          const i = k + 1;
          const skipped = cached && i >= 3;
          const isReached = i < reached;
          const a = anchor(from, CENTRE(id));
          const b = anchor(id, CENTRE(from));
          const state = skipped ? "skipped" : !isReached ? "idle" : returning ? "response" : "request";
          const forward = linkPath(a, b);
          const showDot = !reduced && isReached && !skipped && (returning || i === reached - 1);
          const mid: readonly [number, number] = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09];
          return (
            <g key={id}>
              <Link id={`dns-link-${id}`} from={a} to={b} state={state} />
              {showDot ? <Traveller path={forward} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}
              {isReached && !skipped ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={`${LINK_MS[id]} ms`} bn={`${LINK_MS[id]} ms`} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={BROWSER.x} y={BROWSER.y} active={reached === 1 && !returning} />
        <Pill x={BROWSER.x} y={BROWSER.y + 78} en={BROWSER_NAME.en} bn={BROWSER_NAME.bn} tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={BROWSER.x + 40} y={BROWSER.y - 120} en="learn.example.com" bn="learn.example.com" /> : null}

        {NODE_IDS.slice(1).map((id, k) => {
          const place = POS[id as Exclude<NodeId, "browser">];
          const i = k + 1;
          const skipped = cached && i >= 3;
          const isReached = i < reached;
          const text = note(id, step, cached);
          return (
            <g key={id}>
              <IsoCube x={place.x} y={place.y} w={place.w} tone={place.tone} icon={place.icon} active={i === reached - 1 && !returning} dim={skipped || !isReached} lines={place.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
              {text ? <Pill className="dts-hop" x={place.x} y={id === "recursive" || id === "auth" ? place.y + place.w * 1.155 + 22 : place.y - place.w * 1.155 - 18} en={text.en} bn={text.bn} tone={id === "auth" || (id === "recursive" && cached) ? "green" : "paper"} /> : null}
            </g>
          );
        })}

      </svg>
      <div className="dts-controls" role="group" aria-label={cacheGroup}>
        <button type="button" className="btn btn-outline" aria-pressed={!cached} aria-label={notCached} onClick={() => { setCached(false); onLive(false); }}>
          <T en="Not cached" bn="ক্যাশে নেই" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={cached} aria-label={yesCached} onClick={() => { setCached(true); onLive(true); }}>
          <T en="Cached" bn="ক্যাশে আছে" />
        </button>
      </div>
    </div>
  );
}
