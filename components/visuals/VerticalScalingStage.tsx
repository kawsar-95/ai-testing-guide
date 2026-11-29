"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_LIVE, DOWNTIME_MIN, SIZES, sceneFor, type Live, type SizeCpus } from "@/lib/visuals/vertical-scaling";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 235 };
const SERVER = { x: 400, y: 215 };
const DB = { x: 690, y: 215, w: 52 };
/** Half width of the server cube for each size: it grows with the size. */
const CUBE_W: Record<SizeCpus, number> = { 2: 52, 8: 66, 16: 80 };

const RING_R = 30;
const RING_LEN = Math.round(2 * Math.PI * RING_R * 100) / 100;

function ringColour(pct: number): string {
  return pct >= 90 ? "#d0683a" : pct >= 50 ? "#e0b040" : "#4f9a58";
}

/** A ring gauge: the arc is the share of the resource in use. */
function Ring({ x, y, pct, down, reduced, en, bn }: { x: number; y: number; pct: number; down: boolean; reduced: boolean; en: string; bn: string }) {
  const filled = down ? 0 : Math.round(RING_LEN * (pct / 100) * 100) / 100;
  return (
    <g opacity={down ? 0.45 : 1}>
      <circle cx={x} cy={y} r={RING_R} fill="#fffaf2" stroke="#e3d8c8" strokeWidth={9} />
      <circle
        cx={x}
        cy={y}
        r={RING_R}
        fill="none"
        stroke={ringColour(pct)}
        strokeWidth={9}
        strokeLinecap="butt"
        strokeDasharray={`${filled} ${RING_LEN}`}
        transform={`rotate(-90 ${x} ${y})`}
        style={reduced ? undefined : { transition: "stroke-dasharray 400ms ease, stroke 300ms ease" }}
      />
      <circle cx={x} cy={y} r={RING_R + 5} fill="none" stroke="#46413b" strokeWidth={1.5} />
      <circle cx={x} cy={y} r={RING_R - 5} fill="none" stroke="#46413b" strokeWidth={1.5} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d1b18">
        {down ? "–" : `${pct}%`}
      </text>
      <text x={x} y={y + RING_R + 24} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** One server that grows, two ring gauges, a database, and the users' laptop. */
export function VerticalScalingStage({ step, reduced, onLive }: StageProps) {
  const [live, setLive] = useState<Live>(DEFAULT_LIVE);
  const scene = sceneFor(step, live);
  const w = CUBE_W[scene.cpus];
  const h = w * 1.155;
  const down = scene.down;

  const label = useBn(
    `Server with ${scene.cpus} CPU and ${scene.ramGb} GB RAM, CPU ${down ? "not answering" : `${scene.cpuPct}%`}`,
    `${scene.cpus} CPU ও ${scene.ramGb} GB RAM-এর সার্ভার, CPU ${down ? "সাড়া দিচ্ছে না" : `${scene.cpuPct}%`}`,
  );
  const sizeGroup = useBn("Server size and query", "সার্ভারের সাইজ ও কোয়েরি");

  const sizeLocked = step < 2 || step === 6;
  const slowLocked = step < 5;

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [SERVER.x - w - 10, SERVER.y] as const;
  const a2 = [SERVER.x + w + 10, SERVER.y] as const;
  const b2 = [DB.x - DB.w - 10, DB.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const linkState = down ? "skipped" : "request";
  const mid1 = [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2] as const;
  const mid2 = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2] as const;
  const topY = SERVER.y - h - 18;
  const showResponse = step !== 1 && step !== 7;

  const choose = (cpus: SizeCpus) => {
    const next = { ...live, cpus };
    setLive(next);
    onLive(next);
  };
  const chooseSlow = (slow: boolean) => {
    const next = { ...live, slow };
    setLive(next);
    onLive(next);
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={!down} />
        <Tile x={SERVER.x} y={SERVER.y + w * 0.75} w={w * 1.55} active={!down} />
        <Tile x={DB.x} y={DB.y + DB.w * 0.75} w={DB.w * 1.55} active={scene.slow && step >= 5} />

        <Link id="vs-link-in" from={a1} to={b1} state={linkState} bend={0} />
        <Link id="vs-link-db" from={a2} to={b2} state={linkState} bend={0} />
        {!reduced && !down ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && !down ? <Traveller path={path2} colour="#d0683a" /> : null}
        <Pill
          className="dts-hop"
          x={mid1[0]}
          y={mid1[1]}
          en={showResponse ? `${scene.responseMs} ms` : "no answer"}
          bn={showResponse ? `${scene.responseMs} ms` : "সাড়া নেই"}
          tone={showResponse && step >= 3 && !scene.slow ? "green" : "paper"}
        />
        {step >= 3 && !down ? <Pill className="dts-hop" x={mid2[0]} y={mid2[1]} en={`${scene.dbMs} ms`} bn={`${scene.dbMs} ms`} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={!down} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="users · laptop" bn="ব্যবহারকারী · ল্যাপটপ" tone="green" />

        <IsoCube
          x={SERVER.x}
          y={SERVER.y}
          w={w}
          tone={down ? "violet" : "yellow"}
          icon="server"
          active={!down}
          dim={down}
          lines={[<SvgT key="a" en="Server" bn="সার্ভার" />, <SvgT key="b" en={`${scene.cpus} CPU · ${scene.ramGb} GB`} bn={`${scene.cpus} CPU · ${scene.ramGb} GB`} />]}
        />
        {step === 1 ? <Pill className="dts-hop" x={SERVER.x} y={topY} en={`restart · ${DOWNTIME_MIN} min`} bn={`রিস্টার্ট · ${DOWNTIME_MIN} মিনিট`} /> : null}
        {step === 4 || step === 5 ? <Pill className="dts-hop" x={SERVER.x} y={topY} en="SPOF · one server" bn="SPOF · একটাই সার্ভার" /> : null}
        {step === 6 ? <Pill className="dts-hop" x={SERVER.x} y={topY} en="top size · ceiling" bn="সবচেয়ে বড় · সীমা" /> : null}
        {step === 7 ? <Pill className="dts-hop" x={SERVER.x} y={topY} en="crashed · all down" bn="ক্র্যাশ · সব বন্ধ" /> : null}
        {step === 2 || step === 3 ? <Pill className="dts-hop" x={SERVER.x} y={topY} en={`${scene.capacityX}x capacity`} bn={`${scene.capacityX}x সক্ষমতা`} tone="green" /> : null}

        <IsoCube
          x={DB.x}
          y={DB.y}
          w={DB.w}
          tone={scene.slow ? "yellow" : "green"}
          icon="db"
          dim={down}
          lines={[<SvgT key="a" en="Database" bn="ডাটাবেস" />]}
        />
        {step >= 5 && !down ? (
          <Pill
            className="dts-hop"
            x={DB.x}
            y={DB.y - DB.w * 1.155 - 18}
            en={scene.slow ? "slow query" : "fast query"}
            bn={scene.slow ? "ধীর কোয়েরি" : "দ্রুত কোয়েরি"}
            tone={scene.slow ? "paper" : "green"}
          />
        ) : null}
        {step >= 5 && !down ? (
          <Pill className="dts-hop" x={DB.x} y={DB.y + 118} en={`database ${scene.dbMs} ms`} bn={`ডাটাবেস ${scene.dbMs} ms`} />
        ) : null}

        <Ring x={350} y={410} pct={scene.cpuPct} down={down} reduced={reduced} en="CPU" bn="CPU" />
        <Ring x={450} y={410} pct={scene.ramPct} down={down} reduced={reduced} en="RAM" bn="RAM" />
      </svg>
      <div className="dts-controls" role="group" aria-label={sizeGroup}>
        {SIZES.map((s) => (
          <button
            key={s.cpus}
            type="button"
            className="btn btn-outline"
            aria-pressed={live.cpus === s.cpus}
            disabled={sizeLocked}
            onClick={() => choose(s.cpus)}
          >
            <T en={`${s.cpus} CPU · ${s.ramGb} GB`} bn={`${s.cpus} CPU · ${s.ramGb} GB`} />
          </button>
        ))}
        <button type="button" className="btn btn-outline" aria-pressed={live.slow} disabled={slowLocked} onClick={() => chooseSlow(!live.slow)}>
          {live.slow ? <T en="Slow query: on" bn="ধীর কোয়েরি: চালু" /> : <T en="Slow query: off" bn="ধীর কোয়েরি: বন্ধ" />}
        </button>
      </div>
    </div>
  );
}
