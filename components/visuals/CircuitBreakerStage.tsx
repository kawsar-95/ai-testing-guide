"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CONFIG, sceneFor, type BreakerState, type Outcome } from "@/lib/visuals/circuit-breaker";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const STATE_NAME: Record<BreakerState, string> = { closed: "Closed", open: "Open", "half-open": "Half-Open" };
const STATE_TONE: Record<BreakerState, Tone> = { closed: "green", open: "yellow", "half-open": "blue" };

const CELL: Record<Outcome, { fill: string; glyph: string }> = {
  ok: { fill: "#4f9a58", glyph: "✓" },
  fail: { fill: "#d0683a", glyph: "✗" },
  rejected: { fill: "#e0b040", glyph: "–" },
  "trial-ok": { fill: "#7fa9d6", glyph: "✓" },
  "trial-fail": { fill: "#a8503a", glyph: "?" },
};

const LAPTOP = { x: 105, y: 200 };
const BREAKER = { x: 400, y: 190, w: 62 };
const SERVICE = { x: 690, y: 190, w: 52 };
const CELL_W = 30;
const GAP = 4;

/** The state machine and the stream of calls of the circuit-breaker visual. */
export function CircuitBreakerStage({ step, reduced, onLive }: StageProps) {
  const [broken, setBroken] = useState(true);
  const scene = sceneFor(step, broken);
  const last = scene.ticks[scene.ticks.length - 1];
  const lastIndex = scene.ticks.length - 1;
  const serviceDown = broken && lastIndex >= CONFIG.brokenFrom && lastIndex < CONFIG.fixedAt;
  const open = scene.state === "open";
  const passes = !!last && last.reachedService;
  const failing = !!last && (last.outcome === "fail" || last.outcome === "trial-fail");
  const x0 = (800 - (CONFIG.total * CELL_W + (CONFIG.total - 1) * GAP)) / 2;

  const label = useBn(
    `Circuit breaker, state ${STATE_NAME[scene.state]}, ${scene.ticks.length} calls`,
    `সার্কিট ব্রেকার, স্টেট ${STATE_NAME[scene.state]}, ${scene.ticks.length}টি কল`,
  );
  const group = useBn("Service", "সার্ভিস");
  const fixText = useBn("Fix the service", "সার্ভিস ঠিক করুন");
  const breakText = useBn("Break the service", "সার্ভিস ভাঙুন");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [BREAKER.x - BREAKER.w - 10, BREAKER.y] as const;
  const a2 = [BREAKER.x + BREAKER.w + 10, BREAKER.y] as const;
  const b2 = [SERVICE.x - SERVICE.w - 10, SERVICE.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const dotColour = failing ? "#d0683a" : "#4f9a58";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={scene.ticks.length > 0} />
        <Tile x={BREAKER.x} y={BREAKER.y + BREAKER.w * 0.75} w={BREAKER.w * 1.55} active />
        <Tile x={SERVICE.x} y={SERVICE.y + SERVICE.w * 0.75} w={SERVICE.w * 1.55} active={passes} />

        <Link id="cb-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="cb-link-out" from={a2} to={b2} state={open ? "skipped" : failing ? "request" : "response"} bend={0} />
        {!reduced ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && passes ? <Traveller path={path2} colour={dotColour} /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 22} en="calls" bn="কল" />
        <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 22} en={open ? "blocked" : "passes"} bn={open ? "আটকানো" : "পার হয়"} tone={open ? "paper" : "green"} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="caller" bn="কলার" tone="green" />

        <IsoCube x={BREAKER.x} y={BREAKER.y} w={BREAKER.w} tone={STATE_TONE[scene.state]} icon="level" active lines={[<SvgT key="a" en="Breaker" bn="ব্রেকার" />, <SvgT key="b" en={STATE_NAME[scene.state]} bn={STATE_NAME[scene.state]} />]} />
        <Pill className="dts-hop" x={BREAKER.x} y={BREAKER.y - BREAKER.w * 1.155 - 18} en={`failures ${scene.failRun} / ${CONFIG.threshold}`} bn={`ফেইলিউর ${scene.failRun} / ${CONFIG.threshold}`} />
        {open ? <Pill className="dts-hop" x={BREAKER.x} y={BREAKER.y + 120} en={`fails at once · ${scene.rejected}`} bn={`সঙ্গে সঙ্গে ব্যর্থ · ${scene.rejected}`} /> : null}
        {scene.state === "half-open" ? <Pill className="dts-hop" x={BREAKER.x} y={BREAKER.y + 120} en={`needs ${CONFIG.successNeeded} trials ok`} bn={`লাগবে ${CONFIG.successNeeded}টি সফল ট্রায়াল`} /> : null}

        <IsoCube x={SERVICE.x} y={SERVICE.y} w={SERVICE.w} tone="violet" icon="server" dim={open} lines={[<SvgT key="a" en="Service" bn="সার্ভিস" />, <SvgT key="b" en={serviceDown ? "broken" : "working"} bn={serviceDown ? "ভাঙা" : "ঠিক আছে"} />]} />
        <Pill className="dts-hop" x={SERVICE.x} y={SERVICE.y - SERVICE.w * 1.155 - 18} en={`reached · ${scene.reached}`} bn={`পৌঁছেছে · ${scene.reached}`} />
        <Pill x={SERVICE.x} y={SERVICE.y + 108} en={serviceDown ? "broken" : "working"} bn={serviceDown ? "ভাঙা" : "ঠিক আছে"} tone={serviceDown ? "paper" : "green"} />

        {/* The stream of calls, one cell for each call. */}
        <text x={x0} y={352} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="calls →" bn="কল →" />
        </text>
        {Array.from({ length: CONFIG.total }, (_, i) => {
          const tick = scene.ticks[i];
          const x = x0 + i * (CELL_W + GAP);
          const cell = tick ? CELL[tick.outcome] : undefined;
          return (
            <g key={i}>
              <rect x={x} y={364} width={CELL_W} height={34} rx={5} fill={cell ? cell.fill : "none"} stroke={cell ? "#46413b" : "#c6bbac"} strokeWidth={cell ? 1.5 : 1.5} strokeDasharray={cell ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              {cell ? (
                <text x={x + CELL_W / 2} y={386} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
                  {cell.glyph}
                </text>
              ) : null}
            </g>
          );
        })}
        <text x={400} y={440} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en="✓ passed   ✗ failed   – failed at once   ? trial failed" bn="✓ পার হয়েছে   ✗ ব্যর্থ   – সঙ্গে সঙ্গে ব্যর্থ   ? ট্রায়াল ব্যর্থ" />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={broken}
          aria-label={broken ? fixText : breakText}
          onClick={() => {
            setBroken(!broken);
            onLive(!broken);
          }}
        >
          {broken ? <T en="Fix the service" bn="সার্ভিস ঠিক করুন" /> : <T en="Break the service" bn="সার্ভিস ভাঙুন" />}
        </button>
      </div>
    </div>
  );
}
