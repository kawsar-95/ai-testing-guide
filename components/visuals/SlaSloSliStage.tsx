"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BUDGET,
  DEFAULT_FAILED,
  LAST_STEP,
  MAX_FAILED,
  MIN_FAILED,
  REQUESTS,
  SLA_BP,
  SLA_LIMIT,
  SLO_BP,
  STEP_FAILED,
  budgetLeft,
  budgetUsedPercent,
  sceneFor,
  sliPercent,
} from "@/lib/visuals/sla-slo-sli";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const X0 = 70;
const X1 = 730;
const BAR_Y = 306;
const BAR_H = 34;
const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (bp: number) => `${bp / 100}%`;

/** Failed requests to x: no failures at the right edge (100%), the most failures at the left edge. */
const xFor = (failed: number) => X1 - ((X1 - X0) * failed) / MAX_FAILED;

const LAPTOP = { x: 85, y: 130 };
const API = { x: 365, y: 130, w: 52 };
const MON = { x: 645, y: 130, w: 52 };

/** The SLI gauge with the SLO and SLA lines, and the error budget bar of the sla-slo-sli visual. */
export function SlaSloSliStage({ step, reduced, onLive }: StageProps) {
  const [failed, setFailed] = useState(DEFAULT_FAILED);
  const live = step === LAST_STEP;
  const scene = sceneFor(step, live ? failed : DEFAULT_FAILED);
  const f = scene.failed;
  const transition = reduced ? undefined : "x 340ms cubic-bezier(.2,.7,.2,1), width 340ms cubic-bezier(.2,.7,.2,1), fill 340ms cubic-bezier(.2,.7,.2,1)";
  const ariaSvg = useBn(
    `SLI ${sliPercent(f)}%, ${budgetLeft(f)} of ${BUDGET} budget left`,
    `SLI ${sliPercent(f)}%, ${BUDGET}-এর মধ্যে ${budgetLeft(f)} বাজেট বাকি`,
  );
  const controlsLabel = useBn("Failed requests", "ফেইল হওয়া রিকুয়েস্ট");
  const mx = xFor(f);
  const sloX = xFor(BUDGET);
  const slaX = xFor(SLA_LIMIT);
  const good = scene.zone === "within-slo";
  const markerColor = good ? "#4f9a58" : scene.zone === "slo-missed" ? "#c98a1d" : "#c0452c";
  const apiTone = good ? "green" : scene.zone === "slo-missed" ? "yellow" : "violet";

  const barW = X1 - X0;
  const usedW = Math.min(barW, (barW * f) / BUDGET);
  const pillX = Math.min(X1 - 55, Math.max(X0 + 55, mx));

  const a1 = [LAPTOP.x + 76, LAPTOP.y] as const;
  const b1 = [API.x - API.w - 12, API.y] as const;
  const a2 = [API.x + API.w + 12, API.y] as const;
  const b2 = [MON.x - MON.w - 12, MON.y] as const;
  const p1 = linkPath(a1, b1, 0);
  const p2 = linkPath(a2, b2, 0);
  const mid1 = (a1[0] + b1[0]) / 2;
  const mid2 = (a2[0] + b2[0]) / 2;

  return (
    <div>
      <svg role="img" aria-label={ariaSvg} viewBox="0 0 800 490" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 32} w={104} active={step === 0} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step === 0 || step >= 4} />
        <Tile x={MON.x} y={MON.y + MON.w * 0.75} w={MON.w * 1.55} active={step === 1 || step === 2} />

        <Link id="sla-link-req" from={a1} to={b1} state="request" bend={0} />
        {!reduced && step === 0 ? <Traveller path={p1} /> : null}
        <Pill className="dts-hop" x={mid1} y={LAPTOP.y} en="requests" bn="রিকুয়েস্ট" />
        <Link id="sla-link-sli" from={a2} to={b2} state={step >= 1 ? "response" : "idle"} bend={0} />
        {!reduced && step >= 1 && step <= 2 ? <Traveller path={p2} colour="#4f9a58" reverse={false} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={mid2} y={MON.y} en="SLI" bn="SLI" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en="CI jobs" bn="CI জব" tone="green" />

        <IsoCube x={API.x} y={API.y} w={API.w} tone={apiTone} icon="server" active={step === 0 || step >= 4} lines={[<SvgT key="a" en="API" bn="API" />, <SvgT key="b" en="service" bn="সার্ভিস" />]} />
        <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en={`${fmt(f)} failed`} bn={`${fmt(f)} ফেইল`} tone={good ? "green" : "paper"} />
        {step === 0 ? <Pill className="dts-hop" x={API.x} y={API.y + API.w * 1.155 + 22} en={`${fmt(REQUESTS)} in the window`} bn={`window-তে ${fmt(REQUESTS)}`} /> : null}

        <IsoCube x={MON.x} y={MON.y} w={MON.w} tone="blue" icon="level" dim={step === 0} active={step === 1 || step === 2} lines={[<SvgT key="a" en="Monitor" bn="মনিটর" />, <SvgT key="b" en="SLI" bn="SLI" />]} />
        {scene.showSlo ? <Pill className="dts-hop" x={MON.x} y={MON.y - MON.w * 1.155 - 18} en={`SLO ${pct(SLO_BP)}`} bn={`SLO ${pct(SLO_BP)}`} /> : null}
        {scene.showSla ? <Pill className="dts-hop" x={MON.x} y={MON.y + MON.w * 1.155 + 22} en={`SLA ${pct(SLA_BP)}`} bn={`SLA ${pct(SLA_BP)}`} /> : null}

        {/* The gauge card */}
        <rect x="40" y="262" width="720" height="206" rx="14" fill="#1d1b18" opacity="0.2" transform="translate(3 6)" />
        <rect x="40" y="262" width="720" height="206" rx="14" fill="#fffaf2" stroke="#46413b" strokeWidth={step === 3 ? 3.2 : 2.2} />
        <rect x={X0} y={BAR_Y} width={barW} height={BAR_H} rx="8" fill="#ece2d4" stroke="#46413b" strokeWidth="2" />
        {scene.showSlo ? <rect x={sloX} y={BAR_Y + 1.5} width={X1 - sloX - 1.5} height={BAR_H - 3} fill="#cfe3b2" /> : null}
        {scene.showSla ? <rect x={slaX} y={BAR_Y + 1.5} width={Math.max(0, sloX - slaX)} height={BAR_H - 3} fill="#f6dca0" /> : null}
        {scene.showSla ? <rect x={X0 + 1.5} y={BAR_Y + 1.5} width={Math.max(0, slaX - X0 - 1.5)} height={BAR_H - 3} fill="#f0b8a4" /> : null}
        {scene.showSlo ? <line x1={sloX} x2={sloX} y1={BAR_Y - 6} y2={BAR_Y + BAR_H + 6} stroke="#1d1b18" strokeWidth="2.5" /> : null}
        {scene.showSla ? <line x1={slaX} x2={slaX} y1={BAR_Y - 6} y2={BAR_Y + BAR_H + 6} stroke="#c0452c" strokeWidth="2.5" strokeDasharray="5 4" /> : null}
        {scene.showSlo ? (
          <text x={sloX} y={BAR_Y + BAR_H + 26} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d1b18">
            <SvgT en={`SLO ${pct(SLO_BP)}`} bn={`SLO ${pct(SLO_BP)}`} />
          </text>
        ) : null}
        {scene.showSla ? (
          <text x={slaX} y={BAR_Y + BAR_H + 26} textAnchor="middle" fontSize="13" fontWeight="700" fill="#c0452c">
            <SvgT en={`SLA ${pct(SLA_BP)}`} bn={`SLA ${pct(SLA_BP)}`} />
          </text>
        ) : null}
        <text x={X1} y={BAR_Y + BAR_H + 26} textAnchor="end" fontSize="12" fill="#34302b">
          <SvgT en="100%" bn="100%" />
        </text>
        {/* The measured SLI */}
        <rect x={mx - 4} y={BAR_Y - 8} width="8" height={BAR_H + 16} rx="3" fill={markerColor} stroke="#1d1b18" strokeWidth="1.5" style={{ transition }} />
        <Pill x={pillX} y={BAR_Y - 24} en={`SLI ${sliPercent(f)}%`} bn={`SLI ${sliPercent(f)}%`} tone={good ? "green" : "paper"} />

        {/* The error budget bar */}
        {scene.showBudget ? (
          <g>
            <text x={X0} y="415" fontSize="12" fontWeight="600" fill="#34302b">
              <SvgT en={`Error budget: ${fmt(budgetLeft(f))} / ${fmt(BUDGET)}`} bn={`এরর বাজেট: ${fmt(budgetLeft(f))} / ${fmt(BUDGET)}`} />
            </text>
            <text x={X1} y="415" textAnchor="end" fontSize="12" fontWeight="700" fill={f > BUDGET ? "#c0452c" : "#34302b"}>
              {f > BUDGET ? <SvgT en="budget gone" bn="বাজেট শেষ" /> : <SvgT en={`${budgetUsedPercent(f)}% used`} bn={`${budgetUsedPercent(f)}% খরচ`} />}
            </text>
            <rect x={X0} y="426" width={barW} height="22" rx="7" fill="#ece2d4" stroke="#46413b" strokeWidth="2" />
            <rect x={X0 + 1.5} y="427.5" width={Math.max(0, usedW - 3)} height="19" rx="6" fill={f > BUDGET ? "#c0452c" : "#d0683a"} style={{ transition }} />
          </g>
        ) : null}
      </svg>
      {live ? (
        <div className="dts-controls" role="group" aria-label={controlsLabel}>
          <label className="flex w-full flex-col gap-1 text-sm">
            <span>
              <T en="Failed requests in the window" bn="window-তে ফেইল হওয়া রিকুয়েস্ট" />: <strong>{f}</strong>
            </span>
            <input
              type="range"
              min={MIN_FAILED}
              max={MAX_FAILED}
              step={STEP_FAILED}
              value={failed}
              aria-label="Failed requests in the window"
              onChange={(e) => {
                const next = Number(e.target.value);
                setFailed(next);
                onLive(next);
              }}
              className="w-full"
            />
          </label>
          <p className="m-0 w-full text-center text-sm font-semibold" style={{ color: markerColor }}>
            {scene.zone === "within-slo" ? (
              <T en="SLO met, SLA met" bn="SLO পূরণ, SLA পূরণ" />
            ) : scene.zone === "slo-missed" ? (
              <T en="SLO missed, SLA met" bn="SLO মিস, SLA পূরণ" />
            ) : (
              <T en="SLO missed, SLA missed" bn="SLO মিস, SLA মিস" />
            )}
          </p>
        </div>
      ) : null}
    </div>
  );
}
