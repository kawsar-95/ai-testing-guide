"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CAPACITY,
  LATENCY_AXIS_MS,
  MAX_USERS,
  MIN_USERS,
  SLO_MS,
  errorFrac,
  errorPct,
  latencyFrac,
  latencyMs,
  loadState,
  passesSlo,
  throughput,
  throughputFrac,
  usersFor,
} from "@/lib/visuals/k6-what-is-performance-testing";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 220 };
const SHOP = { x: 400, y: 220, w: 62 };
const GAUGE = { x: 280, y: 332, w: 240, h: 16 };
const PANEL = { x: 680, base: 350, maxH: 130 };
const BAR_X = [600, 680, 760] as const;
const BAR_W = 36;
const DX = 10;
const DY = 5;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** A small isometric bar: a front face, a top and a side. */
function Bar({ cx, frac, fill, top, side, reduced }: { cx: number; frac: number; fill: string; top: string; side: string; reduced: boolean }) {
  const h = round2(Math.max(3, frac * PANEL.maxH));
  const x = cx - BAR_W / 2;
  const y = round2(PANEL.base - h);
  const ease = reduced ? undefined : { transition: "all 300ms ease" };
  return (
    <g>
      <polygon points={`${x + BAR_W},${y} ${x + BAR_W + DX},${y - DY} ${x + BAR_W + DX},${PANEL.base - DY} ${x + BAR_W},${PANEL.base}`} fill={side} stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round" style={ease} />
      <rect x={x} y={y} width={BAR_W} height={h} fill={fill} stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round" style={ease} />
      <polygon points={`${x},${y} ${x + DX},${y - DY} ${x + BAR_W + DX},${y - DY} ${x + BAR_W},${y}`} fill={top} stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round" style={ease} />
    </g>
  );
}

/** One shop, a crowd of users (slider), a capacity gauge and three metric bars. */
export function K6WhatIsPerformanceTestingStage({ step, reduced, onLive }: StageProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const users = usersFor(step, picked ?? undefined);
  const load = loadState(users);
  const errors = errorPct(users);
  const ms = latencyMs(users);
  const served = throughput(users);
  const slo = passesSlo(users);
  const trouble = errors > 0;
  const loadGroup = useBn("Users", "ব্যবহারকারী");
  const label = useBn(
    `A shop with ${users} users: ${ms} ms, ${served} requests a second, ${errors}% errors`,
    `${users} ব্যবহারকারীর একটা শপ: ${ms} ms, প্রতি সেকেন্ডে ${served} অনুরোধ, ${errors}% এরর`,
  );
  const sliderLabel = useBn("Concurrent users", "একসঙ্গে ব্যবহারকারী");
  const sliderText = useBn(`${users} users`, `${users} ব্যবহারকারী`);

  const a = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b = [SHOP.x - SHOP.w - 10, SHOP.y] as const;
  const path = linkPath(a, b, 0);

  const gaugeUsers = round2((GAUGE.w * Math.min(users, MAX_USERS)) / MAX_USERS);
  const gaugeOk = round2((GAUGE.w * Math.min(users, CAPACITY)) / MAX_USERS);
  const gaugeOver = round2(gaugeUsers - gaugeOk);
  const capX = round2(GAUGE.x + (GAUGE.w * CAPACITY) / MAX_USERS);
  const ease = reduced ? undefined : { transition: "all 300ms ease" };

  const sloY = round2(PANEL.base - (PANEL.maxH * SLO_MS) / LATENCY_AXIS_MS);
  const bars = [
    { cx: BAR_X[0], frac: latencyFrac(users), value: `${ms} ms`, fill: ms > 200 ? "#d0683a" : "#7fa9d6", top: ms > 200 ? "#e8a07e" : "#b9d2ec", side: ms > 200 ? "#a8503a" : "#5d86b3" },
    { cx: BAR_X[1], frac: throughputFrac(users), value: `${served}`, fill: "#4f9a58", top: "#8fc796", side: "#3a7742" },
    { cx: BAR_X[2], frac: errorFrac(users), value: `${errors}%`, fill: "#d0683a", top: "#e8a07e", side: "#a8503a" },
  ];

  const note: { en: string; bn: string; green: boolean } | null =
    step >= 6
      ? slo
        ? { en: "SLO passes", bn: "SLO পাস", green: true }
        : { en: "SLO fails", bn: "SLO ব্যর্থ", green: false }
      : trouble
        ? { en: "errors appear", bn: "এরর দেখা দিচ্ছে", green: false }
        : step < 2
          ? { en: "checks pass", bn: "চেক পাস", green: true }
          : null;
  const shopNote =
    load === "over"
      ? { en: "bottleneck", bn: "bottleneck (বাধা)" }
      : load === "full"
        ? { en: "at capacity", bn: "ক্ষমতার সীমায়" }
        : { en: "has room", bn: "জায়গা আছে" };
  const leaving = step >= 5 && load === "over";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={SHOP.x} y={SHOP.y + SHOP.w * 0.75} w={SHOP.w * 1.55} active={load !== "ok"} />
        <Tile x={PANEL.x} y={362} w={112} />

        <Link id="k6wpt-link" from={a} to={b} state={trouble ? "request" : "response"} bend={0} />
        {!reduced ? <Traveller path={path} colour={trouble ? "#d0683a" : "#4f9a58"} /> : null}
        <Pill className="dts-hop" x={(a[0] + b[0]) / 2} y={a[1] - 26} en={`${ms} ms`} bn={`${ms} ms`} tone={trouble ? "paper" : "green"} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en={`${users} users`} bn={`${users} ব্যবহারকারী`} tone="green" />
        {leaving ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y + 126} en="customers leave" bn="গ্রাহক চলে যায়" /> : null}

        <IsoCube x={SHOP.x} y={SHOP.y} w={SHOP.w} tone={load === "ok" ? "green" : "yellow"} icon="server" active={load !== "ok"} lines={[<SvgT key="a" en="Shop" bn="শপ" />, <SvgT key="b" en="server" bn="সার্ভার" />]} />
        <Pill className="dts-hop" x={SHOP.x} y={SHOP.y - SHOP.w * 1.155 - 22} en={shopNote.en} bn={shopNote.bn} tone={load === "over" ? "paper" : "green"} />

        {/* The capacity gauge: users on a scale of 1 to 1000, with the capacity marked. */}
        <rect x={GAUGE.x} y={GAUGE.y} width={GAUGE.w} height={GAUGE.h} rx={8} fill="#fffaf2" stroke="#46413b" strokeWidth="2" />
        <rect x={GAUGE.x} y={GAUGE.y} width={gaugeOk} height={GAUGE.h} rx={8} fill="#4f9a58" style={ease} />
        {gaugeOver > 0 ? <rect x={GAUGE.x + gaugeOk} y={GAUGE.y} width={gaugeOver} height={GAUGE.h} fill="#d0683a" style={ease} /> : null}
        <rect x={GAUGE.x} y={GAUGE.y} width={GAUGE.w} height={GAUGE.h} rx={8} fill="none" stroke="#46413b" strokeWidth="2" />
        <path d={`M${capX} ${GAUGE.y - 8}V${GAUGE.y + GAUGE.h + 8}`} stroke="#1d1b18" strokeWidth="3" strokeLinecap="round" />
        <Pill x={SHOP.x} y={392} en={`capacity ${CAPACITY} req/s`} bn={`ক্ষমতা ${CAPACITY} req/s`} />

        {/* The three metric bars. */}
        {bars.map((bar) => (
          <g key={bar.cx}>
            <Bar cx={bar.cx} frac={bar.frac} fill={bar.fill} top={bar.top} side={bar.side} reduced={reduced} />
            <text x={bar.cx + DX / 2} y={round2(PANEL.base - Math.max(3, bar.frac * PANEL.maxH) - 12)} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
              {bar.value}
            </text>
          </g>
        ))}
        {step >= 6 ? (
          <g>
            <path d={`M${BAR_X[0] - 38} ${sloY}H${BAR_X[0] + 52}`} stroke="#1d1b18" strokeWidth="2" strokeDasharray="6 4" strokeLinecap="round" />
            <text x={BAR_X[0] - 38} y={sloY - 6} fontSize="11" fontWeight="800" fill="#1d1b18">
              <SvgT en="SLO" bn="SLO" />
            </text>
          </g>
        ) : null}
        <Pill x={BAR_X[0]} y={398} en="time" bn="সময়" />
        <Pill x={BAR_X[1]} y={398} en="req/s" bn="req/s" />
        <Pill x={BAR_X[2]} y={398} en="errors" bn="এরর" />
        <Pill x={PANEL.x} y={440} en="k6 report" bn="k6 রিপোর্ট" />
        {note ? <Pill className="dts-hop" x={PANEL.x} y={160} en={note.en} bn={note.bn} tone={note.green ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={loadGroup}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <T en="Users" bn="ব্যবহারকারী" />
          <input
            type="range"
            min={MIN_USERS}
            max={MAX_USERS}
            step={1}
            value={users}
            aria-label={sliderLabel}
            aria-valuetext={sliderText}
            onChange={(e) => {
              const value = Number(e.target.value);
              setPicked(value);
              onLive(value);
            }}
          />
          <output>{users}</output>
        </label>
      </div>
    </div>
  );
}
