"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DOWNLOAD_STEP,
  MAX_VISITORS,
  MIN_VISITORS,
  VISITOR_STEP,
  cpuPct,
  diskPct,
  featuresUp,
  gaugeLevel,
  isDown,
  loginMs,
  partState,
  ramPct,
  visitorsFor,
  type PartId,
  type PartState,
} from "@/lib/visuals/single-server";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 300 };
const CUBE = { x: 420, y: 195, w: 125 };
const CUBE_H = CUBE.w * 1.155;

/** The six parts inside the one box: two columns, three rows. */
const PARTS: readonly { id: PartId; x: number; y: number; en: string; bn: string }[] = [
  { id: "nginx", x: 378, y: 150, en: "Nginx", bn: "Nginx" },
  { id: "app", x: 462, y: 150, en: "app", bn: "অ্যাপ" },
  { id: "mysql", x: 378, y: 195, en: "MySQL", bn: "MySQL" },
  { id: "files", x: 462, y: 195, en: "files", bn: "ফাইল" },
  { id: "logs", x: 378, y: 240, en: "logs", bn: "লগ" },
  { id: "cron", x: 462, y: 240, en: "cron", bn: "ক্রন" },
];

const GAUGE = { top: 130, height: 200, width: 34 };
const GAUGES = [
  { key: "cpu", x: 622, en: "CPU", bn: "CPU" },
  { key: "ram", x: 678, en: "RAM", bn: "RAM" },
  { key: "disk", x: 734, en: "Disk", bn: "ডিস্ক" },
] as const;

const LEVEL_COLOUR = { ok: "#4f9a58", warm: "#e0a23a", hot: "#d0683a" } as const;

/** A small part label inside the box. `busy` fights for CPU, `down` has stopped. */
function PartPill({ x, y, en, bn, state }: { x: number; y: number; en: string; bn: string; state: PartState }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 22;
  const fill = state === "down" ? "#d9d2c6" : state === "busy" ? "#f6d2bd" : "#fffaf2";
  const stroke = state === "busy" ? "#d0683a" : "#1d1b18";
  return (
    <g opacity={state === "down" ? 0.8 : 1}>
      <rect x={x - width / 2 + 1.5} y={y - 11 + 2.5} width={width} height="22" rx="11" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 11} width={width} height="22" rx="11" fill={fill} stroke={stroke} strokeWidth="2" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18" textDecoration={state === "down" ? "line-through" : undefined}>
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** One bar gauge: a track, a fill and the number above. */
function Bar({ x, pct, reduced }: { x: number; pct: number; reduced: boolean }) {
  const fillH = Math.round((GAUGE.height * pct) / 100);
  const colour = LEVEL_COLOUR[gaugeLevel(pct)];
  const left = x - GAUGE.width / 2;
  return (
    <g>
      <rect x={left + 2.5} y={GAUGE.top + 4} width={GAUGE.width} height={GAUGE.height} rx="4" fill="#1d1b18" opacity="0.18" />
      <rect x={left} y={GAUGE.top} width={GAUGE.width} height={GAUGE.height} rx="4" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
      <rect
        x={left + 2}
        y={GAUGE.top + GAUGE.height - fillH + 0}
        width={GAUGE.width - 4}
        height={Math.max(0, fillH - 2)}
        rx="2"
        fill={colour}
        style={reduced ? undefined : { transition: "y 300ms ease, height 300ms ease, fill 300ms ease" }}
      />
      <text x={x} y={GAUGE.top - 10} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d1b18">
        {pct} %
      </text>
    </g>
  );
}

/** One server holding six parts, three shared gauges, and a slider for the visitors. */
export function SingleServerStage({ step, reduced, onLive }: StageProps) {
  const [touched, setTouched] = useState<number | null>(null);
  const visitors = visitorsFor(step, touched ?? undefined);
  const down = isDown(step, visitors);
  const cpu = cpuPct(visitors);
  const ram = ramPct(visitors);
  const disk = diskPct(step, visitors);
  const gaugeValue = { cpu, ram, disk } as const;
  const downloads = step >= DOWNLOAD_STEP && !down;
  const up = featuresUp(step, visitors);
  const label = useBn("One server with six parts, three shared gauges and visitors on a laptop", "ছয়টা অংশসহ একটা সার্ভার, তিনটা ভাগ করা গেজ আর ল্যাপটপে ভিজিটর");
  const controlsLabel = useBn("Visitors", "ভিজিটর");
  const sliderLabel = useBn("Visitors, from 200 to 10000", "ভিজিটর, 200 থেকে 10000");

  const linkA: readonly [number, number] = [170, 285];
  const linkB: readonly [number, number] = [292, 225];
  const dlA: readonly [number, number] = [172, 325];
  const dlB: readonly [number, number] = [292, 268];
  const reqPath = linkPath(linkA, linkB);
  const dlPath = linkPath(dlB, dlA);
  const reqMid: readonly [number, number] = [236, 262];
  const dlMid: readonly [number, number] = [238, 308];

  const boxLabel = down ? { en: "server down", bn: "সার্ভার বন্ধ" } : { en: "one server (VPS)", bn: "একটা সার্ভার (VPS)" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={!down && step >= 1} />
        <Tile x={CUBE.x} y={CUBE.y + CUBE_H - 14} w={165} active={!down && step >= 3} />
        <Tile x={678} y={338} w={100} active={!down && cpu >= 60} />

        <Link id="ss-link-request" from={linkA} to={linkB} state={down ? "idle" : "request"} />
        {downloads ? <Link id="ss-link-download" from={dlB} to={dlA} state="response" /> : null}
        {!reduced && !down && step >= 1 ? <Traveller path={reqPath} colour="#d0683a" /> : null}
        {!reduced && downloads ? <Traveller path={dlPath} colour="#4f9a58" /> : null}
        {step === DOWNLOAD_STEP && !down ? <Pill className="dts-hop" x={reqMid[0]} y={reqMid[1]} en={`${loginMs(step, visitors)} ms`} bn={`${loginMs(step, visitors)} ms`} /> : null}
        {downloads ? <Pill className="dts-hop" x={dlMid[0]} y={dlMid[1]} en="download" bn="ডাউনলোড" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={!down && step >= 1} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en={`${visitors} visitors`} bn={`${visitors} ভিজিটর`} tone="green" />
        {step >= 6 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 100} en="no answer" bn="উত্তর নেই" /> : null}

        <IsoCube x={CUBE.x} y={CUBE.y} w={CUBE.w} tone="yellow" lines={[]} active={step >= 3 && !down} dim={down} />
        {PARTS.map((p) => (
          <PartPill key={p.id} x={p.x} y={p.y} en={p.en} bn={p.bn} state={partState(p.id, step, visitors)} />
        ))}
        <Pill className={step >= 5 ? "dts-hop" : undefined} x={CUBE.x} y={CUBE.y + CUBE_H + 32} en={boxLabel.en} bn={boxLabel.bn} tone={down ? "paper" : "green"} />
        {step >= 6 ? <Pill className="dts-hop" x={CUBE.x} y={CUBE.y - CUBE_H - 22} en="SPOF · one VM" bn="SPOF · একটা VM" /> : null}
        {step >= 1 && !down ? (
          <Pill className="dts-hop" x={CUBE.x} y={CUBE.y - CUBE_H - 22} en={`${up} of 6 up`} bn={`${up}টা চালু`} tone="green" />
        ) : null}

        {GAUGES.map((g) => (
          <g key={g.key}>
            <Bar x={g.x} pct={gaugeValue[g.key]} reduced={reduced} />
            <text x={g.x} y={352} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={g.en} bn={g.bn} />
            </text>
          </g>
        ))}
        <Pill className={step === 0 ? "dts-hop" : undefined} x={678} y={88} en="all parts share" bn="সবাই ভাগ করে" />
      </svg>
      <div className="dts-controls" role="group" aria-label={controlsLabel}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Visitors" bn="ভিজিটর" />: <strong>{visitors}</strong>
          </span>
          <input
            type="range"
            min={MIN_VISITORS}
            max={MAX_VISITORS}
            step={VISITOR_STEP}
            value={visitors}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setTouched(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
