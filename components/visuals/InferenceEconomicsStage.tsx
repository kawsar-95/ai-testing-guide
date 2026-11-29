"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  ACTIVE_ROW,
  CACHE_MINUTES,
  GAP_MAX,
  GAP_MIN,
  LOG_TOKENS,
  OUTPUT_TOKENS,
  PREFIX_TOKENS,
  ROW_FROM,
  ROW_IDS,
  cacheHolds,
  callsFor,
  money,
  sceneFor,
  total,
  type RowId,
} from "@/lib/visuals/inference-economics";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 100, y: 140 };
const MODEL = { x: 400, y: 140, w: 56 };
const CACHE = { x: 690, y: 140, w: 48 };

const ROW_LABEL: Record<RowId, { en: string; bn: string }> = {
  plain: { en: "No cache", bn: "ক্যাশ ছাড়া" },
  batch: { en: "Batch only", bn: "শুধু batch" },
  cache: { en: "Cache only", bn: "শুধু ক্যাশ" },
  both: { en: "Cache + batch", bn: "ক্যাশ + batch" },
  gap: { en: "Cache, 6 min gap", bn: "ক্যাশ, 6 min ফাঁক" },
};
const ROW_COLOUR: Record<RowId, string> = { plain: "#d0683a", batch: "#e0b040", cache: "#4f9a58", both: "#3f7d49", gap: "#a8503a" };

const BAR_X = 250;
const BAR_MAX = 430;
const ROW_Y0 = 318;
const ROW_PITCH = 30;

/** The price of one night of triage, as bars, with a slider for the gap between calls. */
export function InferenceEconomicsStage({ step, reduced, onLive }: StageProps) {
  const [gap, setGap] = useState(GAP_MIN);
  const scene = sceneFor(step, gap);
  const calls = callsFor(step);
  const active = ACTIVE_ROW[Math.max(0, Math.min(step, ACTIVE_ROW.length - 1))] ?? "plain";
  const holds = cacheHolds(gap);
  const cacheOn = step >= 3;
  const half = active === "batch" || active === "both";
  const brokenNow = step >= 7 || (step >= 6 && !holds);
  const visible = ROW_IDS.filter((r) => step >= ROW_FROM[r]);
  const values = visible.map((r) => total(r, calls, gap));
  const maxValue = Math.max(1, ...values);

  const label = useBn(
    `One night of triage priced: ${money(scene.total)} for ${calls} call${calls === 1 ? "" : "s"}`,
    `এক রাতের triage-র দাম: ${calls}টি call-এ ${money(scene.total)}`,
  );
  const group = useBn("Gap between calls", "call-এর মাঝের ফাঁক");
  const sliderLabel = useBn("Gap between calls in minutes", "call-এর মাঝের ফাঁক, মিনিটে");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [MODEL.x - MODEL.w - 10, MODEL.y] as const;
  const a2 = [MODEL.x + MODEL.w + 10, MODEL.y] as const;
  const b2 = [CACHE.x - CACHE.w - 10, CACHE.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const tokenY = 270;
  const cachePill = brokenNow ? { en: "expired", bn: "শেষ" } : { en: "kept 5 min", bn: "5 min থাকে" };
  const linkOut = cacheOn ? (brokenNow || step === 3 ? { en: "write", bn: "লেখা" } : { en: "read", bn: "পড়া" }) : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active />
        <Tile x={CACHE.x} y={CACHE.y + CACHE.w * 0.75} w={CACHE.w * 1.55} active={cacheOn && !brokenNow} />

        <Link id="ie-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="ie-link-out" from={a2} to={b2} state={!cacheOn ? "idle" : brokenNow ? "request" : "response"} bend={0} />
        {!reduced ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && cacheOn ? <Traveller path={path2} colour={brokenNow ? "#d0683a" : "#4f9a58"} /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 24} en={`${money(scene.perCall)} / call`} bn={`${money(scene.perCall)}/কল`} tone="green" />
        {linkOut ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en={linkOut.en} bn={linkOut.bn} tone={linkOut.en === "read" ? "green" : "paper"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="Nightly run" bn="রাতের রান" tone="green" />

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="blue" icon="server" active lines={[<SvgT key="a" en="Model" bn="মডেল" />, <SvgT key="b" en={half ? "50% off" : "full rate"} bn={half ? "50% ছাড়" : "পুরো রেট"} />]} />
        <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en={`${money(scene.total)} · ${calls} call${calls === 1 ? "" : "s"}`} bn={`${money(scene.total)} · ${calls}টি call`} tone="green" />

        <IsoCube x={CACHE.x} y={CACHE.y} w={CACHE.w} tone={brokenNow ? "yellow" : "violet"} icon="db" dim={!cacheOn} lines={[<SvgT key="a" en="Cache" bn="ক্যাশ" />]} />
        {cacheOn ? <Pill className="dts-hop" x={CACHE.x} y={CACHE.y - CACHE.w * 1.155 - 18} en={cachePill.en} bn={cachePill.bn} tone={brokenNow ? "paper" : "green"} /> : null}

        {/* The three parts of one call. */}
        <Pill x={190} y={tokenY} en={`prefix · ${PREFIX_TOKENS.toLocaleString("en-US")}`} bn={`prefix · ${PREFIX_TOKENS.toLocaleString("en-US")}`} tone={cacheOn && !brokenNow ? "green" : "paper"} />
        <Pill x={400} y={tokenY} en={`log · ${LOG_TOKENS.toLocaleString("en-US")}`} bn={`লগ · ${LOG_TOKENS.toLocaleString("en-US")}`} />
        <Pill x={610} y={tokenY} en={`output · ${OUTPUT_TOKENS.toLocaleString("en-US")}`} bn={`আউটপুট · ${OUTPUT_TOKENS.toLocaleString("en-US")}`} />

        {/* The bars: the price of the night (or of one call) for each way to pay. */}
        {ROW_IDS.map((id, i) => {
          const y = ROW_Y0 + i * ROW_PITCH;
          const shown = step >= ROW_FROM[id];
          const value = total(id, calls, gap);
          const width = Math.max(3, Math.round((value / maxValue) * BAR_MAX * 100) / 100);
          const isActive = id === active;
          return (
            <g key={id} opacity={shown ? (isActive ? 1 : 0.7) : 0.5}>
              <text x={36} y={y + 15} fontSize="12" fontWeight={isActive ? 800 : 600} fill="#34302b">
                <SvgT en={ROW_LABEL[id].en} bn={ROW_LABEL[id].bn} />
              </text>
              <rect x={BAR_X} y={y} width={BAR_MAX} height={22} rx={5} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 4" />
              {shown ? (
                <>
                  <rect x={BAR_X} y={y} width={width} height={22} rx={5} fill={ROW_COLOUR[id]} stroke="#46413b" strokeWidth={isActive ? 2.2 : 1.5} style={reduced ? undefined : { transition: "width 400ms ease" }} />
                  <text x={BAR_X + width + 8} y={y + 15} fontSize="12" fontWeight="800" fill="#1d1b18">
                    {money(value)}
                  </text>
                </>
              ) : null}
            </g>
          );
        })}
        <text x={400} y={ROW_Y0 + ROW_IDS.length * ROW_PITCH + 14} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en={calls === 1 ? "bars: the price of one call" : "bars: the price of one night, 200 calls"} bn={calls === 1 ? "বার: একটা call-এর দাম" : "বার: এক রাতের দাম, 200 call"} />
        </text>
      </svg>
      {(
        <div className="dts-controls" role="group" aria-label={group}>
          <label className="flex w-full flex-col gap-1 text-sm">
            <span>
              <T en="Gap between calls" bn="call-এর মাঝের ফাঁক" />: <strong>{gap} min</strong>
              {" · "}
              {holds ? <T en={`cache kept (limit ${CACHE_MINUTES} min)`} bn={`ক্যাশ থাকে (সীমা ${CACHE_MINUTES} min)`} /> : <T en="cache expired" bn="ক্যাশ শেষ" />}
            </span>
            <input
              type="range"
              min={GAP_MIN}
              max={GAP_MAX}
              step={1}
              value={gap}
              aria-label={sliderLabel}
              onChange={(e) => {
                const next = Number(e.target.value);
                setGap(next);
                onLive(next);
              }}
              className="w-full"
            />
          </label>
        </div>
      )}
    </div>
  );
}
