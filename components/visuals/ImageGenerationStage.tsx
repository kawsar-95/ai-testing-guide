"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { activeNode, BREAK_STEP, ERROR_CODE, credentialsIntact, hasMarks, isBlocked, litCount, MARKS_STEP, NODE_IDS, testerReads, type NodeId } from "@/lib/visuals/image-generation";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Face = { en: string; bn: string };
type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: readonly [Face, Face] };

const POS: Record<"promptFilter" | "model" | "outputFilter", Place> = {
  promptFilter: { x: 270, y: 310, w: 48, tone: "violet", icon: "tick", face: [{ en: "Prompt", bn: "প্রম্পট" }, { en: "filter", bn: "ফিল্টার" }] },
  model: { x: 440, y: 190, w: 60, tone: "yellow", icon: "server", face: [{ en: "Image", bn: "ইমেজ" }, { en: "model", bn: "মডেল" }] },
  outputFilter: { x: 610, y: 240, w: 48, tone: "violet", icon: "tick", face: [{ en: "Output", bn: "আউটপুট" }, { en: "filter", bn: "ফিল্টার" }] },
};
const LAPTOP = { x: 105, y: 400 };
const FILE = { x: 630, y: 430 };

const CENTRE = (id: NodeId): readonly [number, number] => (id === "laptop" ? [LAPTOP.x, LAPTOP.y - 20] : id === "file" ? [FILE.x, FILE.y] : [POS[id].x, POS[id].y]);
const RADIUS = (id: NodeId): number => (id === "laptop" ? 62 : id === "file" ? 70 : POS[id].w + 10);

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(id: NodeId, toward: readonly [number, number]): readonly [number, number] {
  const [cx, cy] = CENTRE(id);
  const r = RADIUS(id);
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((cx + (dx / len) * r) * 100) / 100, Math.round((cy + (dy / len) * r) * 100) / 100];
}

type TagTone = "paper" | "green" | "rust";
const TAG_FILL: Record<TagTone, string> = { paper: "#fffaf2", green: "#cfe3b2", rust: "#f6d5c8" };

/** A label like a Pill, but it can be struck out and can slip off. `gone` is the detached state. */
function Tag({ x, y, en, bn, tone = "paper", gone = false, reduced, className }: { x: number; y: number; en: string; bn: string; tone?: TagTone; gone?: boolean; reduced: boolean; className?: string }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  const shift = gone ? `translate(26px, 12px) rotate(7deg)` : "translate(0px, 0px) rotate(0deg)";
  return (
    <g className={className}>
      <g style={{ transform: shift, transformOrigin: `${x}px ${y}px`, transition: reduced ? undefined : "transform 450ms ease, opacity 450ms ease" }} opacity={gone ? 0.6 : 1}>
        <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
        <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill={gone ? "#e9e2d6" : TAG_FILL[tone]} stroke="#1d1b18" strokeWidth="2" strokeDasharray={gone ? "5 4" : undefined} />
        <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
          <SvgT en={en} bn={bn} />
        </text>
        {gone ? <line x1={x - width / 2 + 10} y1={y} x2={x + width / 2 - 10} y2={y} stroke="#d0683a" strokeWidth="2.5" strokeLinecap="round" /> : null}
      </g>
    </g>
  );
}

/** The image file: a flat slab with a small picture on it. Dots in the picture are the watermark in the pixels. */
function ImageFile({ x, y, lit, active, watermark }: { x: number; y: number; lit: boolean; active: boolean; watermark: boolean }) {
  const top = `${x},${y - 30} ${x + 60},${y} ${x},${y + 30} ${x - 60},${y}`;
  const inner = `${x},${y - 23} ${x + 46},${y} ${x},${y + 23} ${x - 46},${y}`;
  const dots: readonly (readonly [number, number])[] = [[-14, -8], [8, -12], [24, 0], [-26, 2], [-6, 8], [14, 10], [-2, -1]];
  return (
    <g opacity={lit ? 1 : 0.4} style={{ transition: "opacity 300ms ease" }}>
      <polygon points={top} transform="translate(2.5 4)" fill="#1d1b18" opacity="0.18" />
      <polygon points={`${x - 60},${y} ${x},${y + 30} ${x},${y + 40} ${x - 60},${y + 10}`} fill="#e3d8c8" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={`${x},${y + 30} ${x + 60},${y} ${x + 60},${y + 10} ${x},${y + 40}`} fill="#d8cbb9" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={top} fill="#f4ece0" stroke="#46413b" strokeWidth={active ? 3.2 : 2.2} strokeLinejoin="round" />
      <polygon points={inner} fill="#e8f1fb" stroke="#46413b" strokeWidth="1.2" strokeLinejoin="round" />
      <polygon points={`${x - 36},${y + 4} ${x - 14},${y - 8} ${x + 4},${y + 2} ${x - 14},${y + 12}`} fill="#a9d08a" stroke="#46413b" strokeWidth="1" strokeLinejoin="round" />
      <ellipse cx={x + 22} cy={y - 6} rx="8" ry="4" fill="#f0c460" stroke="#46413b" strokeWidth="1" />
      {watermark ? dots.map(([dx, dy], i) => <circle key={i} cx={x + dx} cy={y + dy} r="1.6" fill="#503c23" opacity="0.75" />) : null}
    </g>
  );
}

const LAPTOP_NAME = { en: "you · tester", bn: "আপনি · টেস্টার" };

/** One prompt through two filters and the model, the marks on the file, and a switch that resizes and re-saves it. */
export function ImageGenerationStage({ step, reduced, onLive }: StageProps) {
  const [resized, setResized] = useState(true);
  const lit = litCount(step);
  const active = activeNode(step);
  const blocked = isBlocked(step);
  const marks = hasMarks(step);
  const intact = credentialsIntact(step, resized);
  const reading = testerReads(step);
  const label = useBn("A prompt through two safety filters and an image model, and the marks on the image file", "দুটো safety ফিল্টার ও একটা ইমেজ মডেলের ভেতর দিয়ে প্রম্পট, আর ছবির ফাইলের চিহ্ন");
  const groupLabel = useBn("File state", "ফাইলের অবস্থা");
  const freshLabel = useBn("Fresh file", "নতুন ফাইল");
  const resavedLabel = useBn("Resized and re-saved", "সাইজ বদল ও আবার সেভ");

  const linkIds = NODE_IDS.slice(0, 4);
  const lastLit = lit - 2;
  const afterBreak = step >= 5;

  const returnA = anchor("file", CENTRE("laptop"));
  const returnB = anchor("laptop", CENTRE("file"));
  const returnPath = linkPath(returnA, returnB);
  const returnMid: readonly [number, number] = [Math.round(((returnA[0] + returnB[0]) / 2 + (returnB[1] - returnA[1]) * -0.09) * 100) / 100, Math.round(((returnA[1] + returnB[1]) / 2 + (returnB[0] - returnA[0]) * 0.09) * 100) / 100];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={active === "laptop"} />
        {(Object.keys(POS) as (keyof typeof POS)[]).map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + POS[id].w * 0.75} w={POS[id].w * 1.55} active={active === id} />
        ))}
        <Tile x={FILE.x} y={FILE.y + 6} w={84} active={active === "file"} />

        {linkIds.map((from, i) => {
          const to = NODE_IDS[i + 1] as NodeId;
          const isLit = i < lit - 1;
          const a = anchor(from, CENTRE(to));
          const b = anchor(to, CENTRE(from));
          const forward = linkPath(a, b);
          const showDot = !reduced && isLit && !blocked && step <= 4 && step !== 1 && i === lastLit;
          return (
            <g key={from}>
              <Link id={`imggen-link-${from}`} from={a} to={b} state={isLit ? "request" : "idle"} />
              {showDot ? <Traveller path={forward} colour="#d0683a" /> : null}
            </g>
          );
        })}
        {afterBreak && !blocked ? (
          <g>
            <Link id="imggen-link-read" from={returnA} to={returnB} state="response" />
            {!reduced ? <Traveller path={returnPath} colour="#4f9a58" /> : null}
            <Pill className="dts-hop" x={returnMid[0]} y={returnMid[1]} en="c2patool" bn="c2patool" />
          </g>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={active === "laptop"} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en={LAPTOP_NAME.en} bn={LAPTOP_NAME.bn} tone="green" />
        {step <= 1 || blocked ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 100} en="prompt" bn="প্রম্পট" /> : null}

        {(Object.keys(POS) as (keyof typeof POS)[]).map((id) => {
          const place = POS[id];
          const idx = NODE_IDS.indexOf(id);
          return (
            <IsoCube key={id} x={place.x} y={place.y} w={place.w} tone={place.tone} icon={place.icon} active={active === id} dim={idx >= lit} lines={place.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
          );
        })}

        {step === 1 ? <Pill className="dts-hop" x={POS.promptFilter.x} y={POS.promptFilter.y - POS.promptFilter.w * 1.155 - 18} en="prompt checked" bn="প্রম্পট দেখা হলো" tone="green" /> : null}
        {blocked ? <Tag className="dts-hop" reduced={reduced} x={POS.promptFilter.x} y={POS.promptFilter.y - POS.promptFilter.w * 1.155 - 18} en={ERROR_CODE} bn={ERROR_CODE} tone="rust" /> : null}
        {step === 2 ? <Pill className="dts-hop" x={POS.model.x} y={POS.model.y - POS.model.w * 1.155 - 18} en="up to 2 min" bn="2 min পর্যন্ত" /> : null}
        {step === 3 ? <Pill className="dts-hop" x={POS.outputFilter.x} y={POS.outputFilter.y - POS.outputFilter.w * 1.155 - 18} en="image checked" bn="ছবি দেখা হলো" tone="green" /> : null}

        <ImageFile x={FILE.x} y={FILE.y} lit={lit >= 5 && !blocked} active={active === "file"} watermark={marks} />
        {marks ? (
          <g>
            <Tag className="dts-hop" reduced={reduced} x={735} y={392} en="watermark" bn="ওয়াটারমার্ক" tone="paper" />
            <Tag className={step === MARKS_STEP ? "dts-hop" : undefined} reduced={reduced} x={FILE.x} y={490} en="Content Credentials" bn="কনটেন্ট Credentials" tone="green" gone={!intact} />
          </g>
        ) : null}
        {step >= BREAK_STEP && step < 7 && resized ? <Pill className="dts-hop" x={737} y={440} en="re-saved" bn="আবার সেভ" /> : null}

        {reading && intact ? <Tag className="dts-hop" reduced={reduced} x={400} y={455} en="credentials found" bn="credentials আছে" tone="green" /> : null}
        {reading && !intact ? <Tag className="dts-hop" reduced={reduced} x={400} y={455} en="no credentials" bn="credentials নেই" tone="rust" /> : null}
        {reading && !intact ? <Pill className="dts-hop" x={400} y={490} en="missing ≠ real photo" bn="না থাকা ≠ আসল ছবি" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <button type="button" className="btn btn-outline" aria-pressed={!resized} aria-label={freshLabel} onClick={() => { setResized(false); onLive(false); }}>
          <T en="Fresh file" bn="নতুন ফাইল" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={resized} aria-label={resavedLabel} onClick={() => { setResized(true); onLive(true); }}>
          <T en="Resized and re-saved" bn="সাইজ বদল ও আবার সেভ" />
        </button>
      </div>
    </div>
  );
}
