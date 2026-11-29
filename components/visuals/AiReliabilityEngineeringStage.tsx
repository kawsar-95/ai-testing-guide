"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { APP_ATTEMPTS, DEFAULT_TIMEOUT_S, MAX_OUTER, MIN_OUTER, RAMP_BARS, SDK_RETRIES, TIMEOUT_S, barWidth, clampOuter, sceneFor } from "@/lib/visuals/ai-reliability-engineering";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CUBE_Y = 160;
const W = 42;
const LAPTOP = { x: 80, y: 156 };
const APP = { x: 270 };
const SDK = { x: 480 };
const API = { x: 700 };
const H = W * 1.155;

const GRID = { x0: 250, y0: 292, cw: 64, gap: 8, rh: 22, rg: 28 };
const PANEL_X = 580;

/** One user message, the layers of retries below it, and the calls that reach the API. */
export function AiReliabilityEngineeringStage({ step, reduced, onLive }: StageProps) {
  const [outerLive, setOuterLive] = useState(APP_ATTEMPTS);
  const scene = sceneFor(step, outerLive);
  const rows = scene.loop ? scene.outer : 1;
  const sliderOn = step === 2 || step === 3;
  const product = `${scene.outer} × ${scene.sdk} = ${scene.sdk * scene.outer}`;

  const label = useBn(`One message makes ${scene.calls} API calls: ${scene.outer} app tries times ${scene.sdk} SDK attempts`, `একটা মেসেজে ${scene.calls}টা API কল: ${scene.outer} অ্যাপ চেষ্টা গুণ ${scene.sdk} SDK attempt`);
  const group = useBn("App retry loop", "অ্যাপের রিট্রাই লুপ");
  const sliderLabel = useBn("App loop tries", "অ্যাপ লুপের চেষ্টা");
  const appNote = scene.loop ? { en: `${scene.outer} tries`, bn: `${scene.outer}টি চেষ্টা` } : step >= 4 ? { en: "removed", bn: "সরানো" } : null;
  const sdkNote = step === 0 ? { en: "no retry", bn: "রিট্রাই নেই" } : { en: `${SDK_RETRIES} retries`, bn: `${SDK_RETRIES}টি রিট্রাই` };

  const lap: readonly [number, number] = [LAPTOP.x + 88, CUBE_Y];
  const appL: readonly [number, number] = [APP.x - W - 12, CUBE_Y];
  const appR: readonly [number, number] = [APP.x + W + 12, CUBE_Y];
  const sdkL: readonly [number, number] = [SDK.x - W - 12, CUBE_Y];
  const sdkR: readonly [number, number] = [SDK.x + W + 12, CUBE_Y];
  const apiL: readonly [number, number] = [API.x - W - 12, CUBE_Y];
  const loopOn = scene.loop;
  const resp = step === 6;
  const hex = `${API.x},${CUBE_Y - H} ${API.x + W},${CUBE_Y - H / 2} ${API.x + W},${CUBE_Y + H / 2} ${API.x},${CUBE_Y + H} ${API.x - W},${CUBE_Y + H / 2} ${API.x - W},${CUBE_Y - H / 2}`;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={96} active={step === 0} />
        <Tile x={APP.x} y={CUBE_Y + W * 0.75} w={W * 1.55} active={loopOn} />
        <Tile x={SDK.x} y={CUBE_Y + W * 0.75} w={W * 1.55} active={step >= 1} />
        <Tile x={API.x} y={CUBE_Y + W * 0.75} w={W * 1.55} active />

        <Link id="rel-link-1" from={lap} to={appL} state={resp ? "response" : "request"} bend={0} />
        <Link id="rel-link-2" from={appR} to={sdkL} state={step >= 4 ? "skipped" : step >= 2 ? "request" : "skipped"} bend={0} />
        <Link id="rel-link-3" from={sdkR} to={apiL} state="request" bend={0} />
        {!reduced ? <Traveller path={linkPath(lap, appL, 0)} colour={resp ? "#4f9a58" : "#d0683a"} reverse={resp} /> : null}
        {!reduced && step >= 2 && step < 4 ? <Traveller path={linkPath(appR, sdkL, 0)} /> : null}
        {!reduced ? <Traveller path={linkPath(sdkR, apiL, 0)} /> : null}
        {step >= 1 && step < 5 ? <Pill className="dts-hop" x={(sdkR[0] + apiL[0]) / 2} y={CUBE_Y - 22} en="backoff" bn="ব্যাকঅফ" /> : null}
        {scene.timeoutS !== null ? <Pill className="dts-hop" x={(sdkR[0] + apiL[0]) / 2} y={CUBE_Y - 22} en={`${scene.timeoutS} s`} bn={`${scene.timeoutS} s`} tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="1 user message" bn="1টি মেসেজ" tone="green" />

        <IsoCube x={APP.x} y={CUBE_Y} w={W} tone="violet" icon="change" dim={!loopOn} lines={[<SvgT key="a" en="App" bn="অ্যাপ" />, <SvgT key="b" en="retry loop" bn="রিট্রাই লুপ" />]} />
        {appNote ? <Pill className="dts-hop" x={APP.x} y={CUBE_Y - H - 18} en={appNote.en} bn={appNote.bn} /> : null}

        <IsoCube x={SDK.x} y={CUBE_Y} w={W} tone="blue" icon="replay" dim={step === 0} lines={[<SvgT key="a" en="SDK" bn="SDK" />, <SvgT key="b" en="retries" bn="রিট্রাই" />]} />
        <Pill className="dts-hop" x={SDK.x} y={CUBE_Y - H - 18} en={sdkNote.en} bn={sdkNote.bn} />

        <IsoCube x={API.x} y={CUBE_Y} w={W} tone="yellow" icon="server" lines={[<SvgT key="a" en="API" bn="API" />, <SvgT key="b" en="529" bn="529" />]} />
        <polygon points={hex} fill="#d0683a" fillOpacity="0.32" stroke="#d0683a" strokeWidth="2" strokeLinejoin="round" pointerEvents="none" />
        <Pill className="dts-hop" x={API.x} y={CUBE_Y - H - 18} en="overloaded" bn="ওভারলোডেড" />
        <Pill className="dts-hop" x={API.x} y={CUBE_Y + H + 22} en={`calls · ${scene.calls}`} bn={`কল · ${scene.calls}`} />

        {/* The calls, one cell for each API call: a row for each app try, a column for each SDK attempt. */}
        <text x={GRID.x0 - 6} y={GRID.y0 - 14} textAnchor="end" fontSize="11" fontWeight="700" fill="#34302b">
          <SvgT en="app try ↓" bn="অ্যাপ চেষ্টা ↓" />
        </text>
        {[0, 1, 2].map((c) => (
          <text key={c} x={GRID.x0 + c * (GRID.cw + GRID.gap) + GRID.cw / 2} y={GRID.y0 - 8} textAnchor="middle" fontSize="11" fill="#34302b" opacity={c < scene.sdk ? 1 : 0.35}>
            {c === 0 ? <SvgT en="call" bn="কল" /> : <SvgT en="retry" bn="রিট্রাই" />}
          </text>
        ))}
        {Array.from({ length: rows }, (_, r) => (
          <g key={r}>
            <text x={GRID.x0 - 8} y={GRID.y0 + r * GRID.rg + 16} textAnchor="end" fontSize="11" fill="#34302b">
              <SvgT en={`try ${r + 1}`} bn={`চেষ্টা ${r + 1}`} />
            </text>
            {[0, 1, 2].map((c) => {
              const lit = r < scene.litRows && c < scene.sdk;
              const x = GRID.x0 + c * (GRID.cw + GRID.gap);
              const y = GRID.y0 + r * GRID.rg;
              return (
                <g key={c}>
                  <rect x={x} y={y} width={GRID.cw} height={GRID.rh} rx={5} fill={lit ? "#d0683a" : "none"} stroke={lit ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={lit ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
                  {lit ? (
                    <text x={x + GRID.cw / 2} y={y + 16} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fffaf2">
                      ✗
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        ))}

        {/* The side panel: the product, the timeout bars, or the traffic bars. */}
        {step !== 5 && step !== 7 ? (
          <g>
            <text x={660} y={354} textAnchor="middle" fontSize="38" fontWeight="800" fill="#1d1b18">
              {product}
            </text>
            <text x={660} y={380} textAnchor="middle" fontSize="13" fontWeight="700" fill="#34302b">
              <SvgT en="API calls" bn="API কল" />
            </text>
          </g>
        ) : null}
        {step === 5 ? (
          <g>
            <text x={PANEL_X} y={318} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`default · ${DEFAULT_TIMEOUT_S / 60} min`} bn={`ডিফল্ট · ${DEFAULT_TIMEOUT_S / 60} min`} />
            </text>
            <rect x={PANEL_X} y={324} width={barWidth(DEFAULT_TIMEOUT_S, 160)} height={14} rx={4} fill="#c6bbac" stroke="#46413b" strokeWidth={1.5} />
            <text x={PANEL_X} y={366} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`fix · ${TIMEOUT_S} s`} bn={`সমাধান · ${TIMEOUT_S} s`} />
            </text>
            <rect x={PANEL_X} y={372} width={barWidth(TIMEOUT_S, 160)} height={14} rx={2} fill="#4f9a58" stroke="#46413b" strokeWidth={1.5} />
          </g>
        ) : null}
        {step === 7 ? (
          <g>
            {RAMP_BARS.map((v, i) => (
              <rect key={i} x={PANEL_X + i * 24} y={420 - v * 18} width={16} height={v * 18} rx={3} fill="#4f9a58" stroke="#46413b" strokeWidth={1.5} />
            ))}
            <rect x={730} y={420 - 5 * 18} width={16} height={5 * 18} rx={3} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} />
            <Pill className="dts-hop" x={640} y={440} en="slow ramp" bn="ধীর বাড়া" tone="green" />
            <Pill className="dts-hop" x={738} y={440} en="sharp" bn="হঠাৎ" />
          </g>
        ) : null}

        {scene.fallback ? <Pill className="dts-hop" x={400} y={472} en="fallback: short message + human link" bn="ফলব্যাক: ছোট মেসেজ + মানুষের লিংক" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span>
            <T en="App loop tries" bn="অ্যাপ লুপের চেষ্টা" />: <strong>{outerLive}</strong>
          </span>
          <input
            type="range"
            min={MIN_OUTER}
            max={MAX_OUTER}
            step={1}
            value={outerLive}
            disabled={!sliderOn}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampOuter(Number(e.target.value));
              setOuterLive(next);
              onLive(next);
            }}
          />
          {sliderOn ? null : (
            <span>
              <T en="(works in steps 3 and 4)" bn="(ধাপ 3 ও 4-এ কাজ করে)" />
            </span>
          )}
        </label>
      </div>
    </div>
  );
}
