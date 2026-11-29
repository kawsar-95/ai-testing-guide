"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  SCENARIOS,
  TOTAL_VUS,
  CLOSED_VUS,
  T_MAX,
  T_MIN,
  T_STEP,
  closedPerMin,
  defaultT,
  droppedPerMin,
  gaugePx,
  laneShown,
  litLanes,
  openStartedPerMin,
  poolFor,
  snapT,
  vusBusy,
} from "@/lib/visuals/k6-scenarios-and-executors";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 100, y: 140 };
const GEN = { x: 100, y: 370, w: 46 };
const SERVER = { x: 690, y: 255, w: 52 };
const CELL = 18;
const CELL_GAP = 3;
const BAR_COLOURS = ["#cfe3b2", "#f0c460", "#9dbde4", "#c7b5e6", "#e3d8c8"];

/** Where a link starts or ends, as plain pairs. */
const TOP_A = [LAPTOP.x + 86, LAPTOP.y + 4] as const;
const TOP_B = [SERVER.x - SERVER.w - 10, SERVER.y - 16] as const;
const BOT_A = [GEN.x + GEN.w + 12, GEN.y] as const;
const BOT_B = [SERVER.x - SERVER.w - 10, SERVER.y + 30] as const;

function midOf(a: readonly [number, number], b: readonly [number, number], bend: number): readonly [number, number] {
  const x = Math.round(((a[0] + b[0]) / 2 - (b[1] - a[1]) * bend * 0.5) * 100) / 100;
  const y = Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * bend * 0.5) * 100) / 100;
  return [x, y];
}

/** Closed lane (a VU waits) and open lane (arrivals on a clock) against the same server. */
export function K6ScenariosAndExecutorsStage({ step, reduced, onLive }: StageProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const t = picked ?? defaultT(step);
  const pool = poolFor(step);
  const lit = litLanes(step);
  const closedShown = laneShown(step, "closed");
  const openShown = laneShown(step, "open");
  const closed = closedPerMin(t);
  const started = openStartedPerMin(t, pool);
  const dropped = droppedPerMin(t, pool);
  const busy = vusBusy(t, pool);
  const slow = t >= 3;

  const label = useBn(
    `Closed and open load against a server that answers in ${t} s`,
    `${t} s-এ সাড়া দেওয়া সার্ভারের ওপর closed ও open লোড`,
  );
  const group = useBn("Server response time", "সার্ভারের সাড়ার সময়");
  const rangeLabel = useBn("Server response time in seconds", "সার্ভারের সাড়ার সময়, সেকেন্ডে");

  const closedOpacity = !closedShown ? 0 : lit.closed || (!lit.open) ? 1 : 0.45;
  const openOpacity = !openShown ? 0 : lit.open || (!lit.closed) ? 1 : 0.45;
  const fade = reduced ? undefined : { transition: "opacity 300ms ease" };
  const dimAll = step === 0 ? 0.35 : 1;

  const topPath = linkPath(TOP_A, TOP_B, 0.08);
  const botPath = linkPath(BOT_A, BOT_B, 0.08);
  const topMid = midOf(TOP_A, TOP_B, 0.08);
  const botMid = midOf(BOT_A, BOT_B, 0.08);

  const stripW = pool * (CELL + CELL_GAP) - CELL_GAP;
  const stripX = Math.round(425 - stripW / 2);

  let barX = 180;
  const barTotal = 440;
  const segments = SCENARIOS.map((s, i) => {
    const w = Math.round((s.vus / TOTAL_VUS) * barTotal) - 3;
    const seg = { name: s.name, vus: s.vus, x: barX, w, colour: BAR_COLOURS[i] ?? "#e3d8c8" };
    barX += w + 3;
    return seg;
  });

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* Step 0: the traffic mix, five scenarios side by side. */}
        {step === 0 ? (
          <g>
            {segments.map((s, i) => (
              <g key={s.name}>
                <rect x={s.x + 1.5} y={16.5} width={s.w} height={28} rx={6} fill="#1d1b18" />
                <rect x={s.x} y={14} width={s.w} height={28} rx={6} fill={s.colour} stroke="#1d1b18" strokeWidth={2} />
                <text x={s.x + s.w / 2} y={33} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
                  {i === 0 ? <SvgT en={`recharge · ${s.vus}`} bn={`recharge · ${s.vus}`} /> : i === 1 ? <SvgT en={`sendMoney · ${s.vus}`} bn={`sendMoney · ${s.vus}`} /> : `${s.vus}`}
                </text>
              </g>
            ))}
            <Pill className="dts-hop" x={400} y={68} en={`${SCENARIOS.length} scenarios · ${TOTAL_VUS} VUs`} bn={`${SCENARIOS.length}টি scenario · ${TOTAL_VUS} VUs`} tone="green" />
          </g>
        ) : null}

        <g opacity={dimAll}>
          {/* Tiles */}
          <g opacity={step === 0 ? 1 : closedOpacity} style={fade}>
            <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={lit.closed} />
          </g>
          <g opacity={step === 0 ? 1 : openOpacity} style={fade}>
            <Tile x={GEN.x} y={GEN.y + GEN.w * 0.75} w={GEN.w * 1.55} active={lit.open} />
          </g>
          <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={step >= 1} />

          {/* Closed lane */}
          <g opacity={step === 0 ? 1 : closedOpacity} style={fade}>
            <Link id="k6-link-closed" from={TOP_A} to={TOP_B} state={step === 0 ? "idle" : "request"} bend={0.08} />
            {!reduced && lit.closed ? <Traveller path={topPath} colour="#d0683a" /> : null}
            {step >= 1 ? <Pill className="dts-hop" x={topMid[0]} y={topMid[1]} en={`waits ${t} s`} bn={`অপেক্ষা ${t} s`} /> : null}
            <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={lit.closed} />
            <Pill className="dts-hop" x={LAPTOP.x} y={58} en={`Closed · ${CLOSED_VUS} VU`} bn={`ক্লোজড · ${CLOSED_VUS} VU`} tone="green" />
            {step >= 1 ? <Pill className="dts-hop" x={LAPTOP.x} y={228} en={`starts ${closed} / min`} bn={`শুরু ${closed} / min`} tone={slow ? "paper" : "green"} /> : null}
          </g>

          {/* Open lane */}
          <g opacity={step === 0 ? 1 : openOpacity} style={fade}>
            <Link id="k6-link-open" from={BOT_A} to={BOT_B} state={step === 0 ? "idle" : "request"} bend={0.08} />
            {!reduced && lit.open ? <Traveller path={botPath} colour="#d0683a" /> : null}
            {step >= 2 ? <Pill className="dts-hop" x={botMid[0]} y={botMid[1]} en="every 1 s" bn="প্রতি 1 s" /> : null}
            <IsoCube x={GEN.x} y={GEN.y} w={GEN.w} tone="blue" icon="clock" active={lit.open} lines={[<SvgT key="a" en="Arrivals" bn="আগমন" />, <SvgT key="b" en="1 / s" bn="1 / s" />]} />
            <Pill className="dts-hop" x={GEN.x} y={GEN.y - GEN.w * 1.155 - 18} en="Open · arrivals" bn="ওপেন · আগমন" tone="green" />
            {step >= 2 ? <Pill className="dts-hop" x={GEN.x} y={GEN.y + GEN.w * 1.155 + 22} en={`starts ${started} / min`} bn={`শুরু ${started} / min`} tone="green" /> : null}
            {step >= 4 ? (
              <g>
                <Pill className="dts-hop" x={330} y={434} en={`VUs busy ${busy} / ${pool}`} bn={`ব্যস্ত VU ${busy} / ${pool}`} />
                {dropped > 0 ? <Pill className="dts-hop" x={535} y={434} en={`dropped ${dropped} / min`} bn={`বাদ ${dropped} / min`} /> : null}
                {Array.from({ length: pool }, (_, i) => (
                  <rect key={i} x={stripX + i * (CELL + CELL_GAP)} y={458} width={CELL} height={CELL} rx={4} fill={i < busy ? "#d0683a" : "#fffaf2"} stroke="#46413b" strokeWidth={1.5} />
                ))}
              </g>
            ) : null}
          </g>

          {/* The one server */}
          <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone="yellow" icon="server" active={step >= 1} dim={step === 0} lines={[<SvgT key="a" en="Server" bn="সার্ভার" />, <SvgT key="b" en={`${t} s`} bn={`${t} s`} />]} />
          {slow && step >= 3 ? <Pill className="dts-hop" x={SERVER.x} y={SERVER.y - SERVER.w * 1.155 - 18} en="slow server" bn="ধীর সার্ভার" /> : null}

          {/* Load on the server: one bar for each lane. */}
          {step >= 1 ? (
            <g>
              <Pill className="dts-hop" x={SERVER.x} y={352} en="load on server" bn="সার্ভারে লোড" />
              <text x={590} y={391} textAnchor="end" fontSize="11" fontWeight="700" fill="#34302b">
                <SvgT en="closed" bn="ক্লোজড" />
              </text>
              <rect x={596} y={380} width={150} height={14} rx={4} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 4" />
              <rect x={596} y={380} width={gaugePx(closed)} height={14} rx={4} fill="#4f9a58" stroke="#46413b" strokeWidth={1.5} />
              <text x={596 + Math.max(gaugePx(closed), 8) + 6} y={391} fontSize="11" fontWeight="800" fill="#1d1b18">{closed}</text>
              {openShown ? (
                <g>
                  <text x={590} y={415} textAnchor="end" fontSize="11" fontWeight="700" fill="#34302b">
                    <SvgT en="open" bn="ওপেন" />
                  </text>
                  <rect x={596} y={404} width={150} height={14} rx={4} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 4" />
                  <rect x={596} y={404} width={gaugePx(started)} height={14} rx={4} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} />
                  <text x={596 + Math.max(gaugePx(started), 8) + 6} y={415} fontSize="11" fontWeight="800" fill="#1d1b18">{started}</text>
                </g>
              ) : null}
            </g>
          ) : null}
        </g>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label>
          <T en="Server response time" bn="সার্ভারের সাড়ার সময়" /> <strong>{t} s</strong>{" "}
          <input
            type="range"
            min={T_MIN}
            max={T_MAX}
            step={T_STEP}
            value={t}
            aria-label={rangeLabel}
            onChange={(e) => {
              const v = snapT(Number(e.target.value));
              setPicked(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
