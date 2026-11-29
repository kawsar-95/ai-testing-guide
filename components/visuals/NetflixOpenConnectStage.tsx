"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_BANDWIDTH,
  DISTANCE_MS,
  LADDER,
  MAX_BANDWIDTH,
  MIN_BANDWIDTH,
  OCA_NAME,
  STEP,
  healthyCount,
  levelFor,
  levelIndex,
  nearestDown,
  pickedAt,
  servingAt,
  TOTAL_OCAS,
} from "@/lib/visuals/netflix-open-connect";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const LAP = { x: 105, y: 390 };
const LAP_C: Pt = [LAP.x, LAP.y - 20];
const PB = { x: 260, y: 115, w: 52 };
const ST = { x: 560, y: 115, w: 52 };
const OCA_A = { x: 390, y: 270, w: 52 };
const OCA_B = { x: 680, y: 290, w: 52 };

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** The point on the edge of a shape (a circle of radius r round c) that faces `toward`. */
function edge(c: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(c[0] + (dx / len) * r), r2(c[1] + (dy / len) * r)];
}

/** The middle of the curve that linkPath draws, for a pill. */
function mid(a: Pt, b: Pt, bend: number): Pt {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [r2(0.25 * a[0] + 0.5 * cx + 0.25 * b[0]), r2(0.25 * a[1] + 0.5 * cy + 0.25 * b[1])];
}

const R_CUBE = (w: number): number => w + 10;
const C_PB: Pt = [PB.x, PB.y];
const C_ST: Pt = [ST.x, ST.y];
const C_A: Pt = [OCA_A.x, OCA_A.y];
const C_B: Pt = [OCA_B.x, OCA_B.y];

type LinkDef = { id: string; a: Pt; b: Pt; bend: number };
function link(id: string, from: Pt, rFrom: number, to: Pt, rTo: number, bend: number, shift: number = 0): LinkDef {
  const a = edge(from, rFrom, to);
  return { id, a: [a[0], r2(a[1] + shift)], b: edge(to, rTo, from), bend };
}

const L_PLAY = link("nf-link-play", LAP_C, 62, C_PB, R_CUBE(PB.w), 0.1);
const L_STEER = link("nf-link-steer", C_PB, R_CUBE(PB.w), C_ST, R_CUBE(ST.w), 0);
const L_A = link("nf-link-a", LAP_C, 62, C_A, R_CUBE(OCA_A.w), 0.1);
const L_B = link("nf-link-b", LAP_C, 62, C_B, R_CUBE(OCA_B.w), 0.2, 18);
const L_HA = link("nf-link-ha", C_A, R_CUBE(OCA_A.w), C_ST, R_CUBE(ST.w), 0.1);
const L_HB = link("nf-link-hb", C_B, R_CUBE(OCA_B.w), C_ST, R_CUBE(ST.w), 0.1);

type State = "idle" | "request" | "response" | "skipped";

/** The playback request, the steering and the video of Netflix Open Connect, with a bandwidth slider and a failing OCA. */
export function NetflixOpenConnectStage({ step, reduced, onLive }: StageProps) {
  const [bandwidth, setBandwidth] = useState(DEFAULT_BANDWIDTH);
  const [down, setDown] = useState(false);

  const aDown = nearestDown(step, down);
  const picked = pickedAt(step, down);
  const serving = servingAt(step, down);
  const healthy = healthyCount(step, down);
  const level = levelFor(bandwidth);
  const idx = levelIndex(bandwidth);
  const ladderOn = step >= STEP.rights;

  const label = useBn(
    `Playing a title: ${healthy} of ${TOTAL_OCAS} OCAs healthy, video from ${serving ? OCA_NAME[serving] : "no OCA yet"}`,
    `একটা টাইটেল চালানো: ${TOTAL_OCAS}টির মধ্যে ${healthy}টি OCA সুস্থ, ভিডিও আসছে ${serving ? OCA_NAME[serving] : "কোনো OCA থেকে এখনও নয়"}`,
  );
  const group = useBn("Bandwidth and OCA failure", "ব্যান্ডউইডথ ও OCA ব্যর্থতা");
  const sliderLabel = useBn("Bandwidth in Mbps", "ব্যান্ডউইডথ (Mbps)");
  const downLabel = useBn("Nearest OCA is down", "কাছের OCA বন্ধ আছে");
  const failLabel = useBn("Fail the nearest OCA", "কাছের OCA বন্ধ করুন");
  const toggleLabel = aDown ? downLabel : failLabel;

  const states: Record<string, { state: State; dot: boolean; reverse: boolean }> = {
    play: step === STEP.ask ? { state: "request", dot: true, reverse: false } : step === STEP.urls ? { state: "response", dot: true, reverse: true } : { state: "idle", dot: false, reverse: false },
    steer: step === STEP.steer ? { state: "request", dot: true, reverse: false } : step === STEP.urls ? { state: "response", dot: true, reverse: true } : { state: "idle", dot: false, reverse: false },
    a: serving === "a" ? { state: "response", dot: true, reverse: true } : aDown && step >= STEP.fail ? { state: "skipped", dot: false, reverse: false } : { state: "idle", dot: false, reverse: false },
    b: serving === "b" ? { state: "response", dot: true, reverse: true } : { state: "idle", dot: false, reverse: false },
    ha: aDown ? { state: "skipped", dot: false, reverse: false } : step === STEP.report ? { state: "request", dot: true, reverse: false } : { state: "idle", dot: false, reverse: false },
    hb: step === STEP.report ? { state: "request", dot: true, reverse: false } : { state: "idle", dot: false, reverse: false },
  };

  const draw = (key: string, l: LinkDef) => {
    const s = states[key];
    if (!s) return null;
    const path = linkPath(l.a, l.b, l.bend);
    const colour = s.state === "response" ? "#4f9a58" : "#d0683a";
    return (
      <g key={key}>
        <Link id={l.id} from={l.a} to={l.b} state={s.state} bend={l.bend} />
        {!reduced && s.dot ? <Traveller path={path} reverse={s.reverse} colour={colour} /> : null}
      </g>
    );
  };

  const midA = mid(L_A.a, L_A.b, L_A.bend);
  const midB = mid(L_B.a, L_B.b, L_B.bend);
  const midPlay = mid(L_PLAY.a, L_PLAY.b, L_PLAY.bend);
  const midSteer = mid(L_STEER.a, L_STEER.b, L_STEER.bend);

  const noteA = aDown ? { en: "down ✗", bn: "বন্ধ ✗" } : serving === "a" ? { en: "sending video", bn: "ভিডিও পাঠায়" } : { en: "healthy", bn: "সুস্থ" };
  const noteB = serving === "b" ? { en: "sending video", bn: "ভিডিও পাঠায়" } : { en: "healthy", bn: "সুস্থ" };
  const pickName = picked ? OCA_NAME[picked] : "";
  const awsDim = step >= STEP.play;

  const BAR_X0 = 302;
  const BAR_W = 28;
  const BAR_GAP = 14;
  const BASE = 486;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAP.x} y={LAP.y + 28} w={104} active={step === STEP.ask || step === STEP.urls} />
        <Tile x={PB.x} y={PB.y + PB.w * 0.75} w={PB.w * 1.55} active={step === STEP.ask || step === STEP.rights || step === STEP.urls} />
        <Tile x={ST.x} y={ST.y + ST.w * 0.75} w={ST.w * 1.55} active={step === STEP.report || step === STEP.steer} />
        <Tile x={OCA_A.x} y={OCA_A.y + OCA_A.w * 0.75} w={OCA_A.w * 1.55} active={serving === "a"} />
        <Tile x={OCA_B.x} y={OCA_B.y + OCA_B.w * 0.75} w={OCA_B.w * 1.55} active={serving === "b"} />

        {draw("play", L_PLAY)}
        {draw("steer", L_STEER)}
        {draw("a", L_A)}
        {draw("b", L_B)}
        {draw("ha", L_HA)}
        {draw("hb", L_HB)}

        <IsoLaptop x={LAP.x} y={LAP.y} active={step === STEP.ask || step === STEP.urls || serving !== null} />
        <Pill x={LAP.x} y={LAP.y + 78} en="you · device" bn="আপনি · ডিভাইস" tone="green" />

        <IsoCube x={PB.x} y={PB.y} w={PB.w} tone="blue" icon="globe" dim={awsDim} active={step === STEP.rights} lines={[<SvgT key="a" en="Playback" bn="প্লেব্যাক" />, <SvgT key="b" en="services" bn="সার্ভিস" />]} />
        <IsoCube x={ST.x} y={ST.y} w={ST.w} tone="violet" icon="hops" dim={awsDim} active={step === STEP.steer} lines={[<SvgT key="a" en="Steering" bn="স্টিয়ারিং" />, <SvgT key="b" en="service" bn="সার্ভিস" />]} />
        <IsoCube x={OCA_A.x} y={OCA_A.y} w={OCA_A.w} tone="yellow" icon="server" dim={aDown} active={serving === "a"} lines={[<SvgT key="a" en="OCA A" bn="OCA A" />, <SvgT key="b" en="nearest" bn="কাছের" />]} />
        <IsoCube x={OCA_B.x} y={OCA_B.y} w={OCA_B.w} tone="yellow" icon="server" active={serving === "b"} lines={[<SvgT key="a" en="OCA B" bn="OCA B" />, <SvgT key="b" en="next" bn="পরের" />]} />

        <Pill x={410} y={75} en="Control plane · AWS" bn="কন্ট্রোল প্লেন · AWS" />
        {step === STEP.ask ? <Pill className="dts-hop" x={PB.x} y={PB.y - PB.w * 1.155 - 18} en="play request" bn="play অনুরোধ" /> : null}
        {step >= STEP.rights ? <Pill className="dts-hop" x={PB.x} y={PB.y - PB.w * 1.155 - 18} en="rights ✓" bn="অধিকার ✓" tone="green" /> : null}
        {step < STEP.steer ? (
          <Pill className="dts-hop" x={ST.x} y={ST.y - ST.w * 1.155 - 18} en="health · files" bn="স্বাস্থ্য · ফাইল" />
        ) : (
          <Pill className="dts-hop" x={ST.x} y={ST.y - ST.w * 1.155 - 18} en={`picks ${pickName}`} bn={`বাছে ${pickName}`} tone="green" />
        )}

        {step === STEP.ask ? <Pill className="dts-hop" x={midPlay[0]} y={midPlay[1]} en="play" bn="চালান" /> : null}
        {step === STEP.urls ? <Pill className="dts-hop" x={midPlay[0]} y={midPlay[1]} en="URLs" bn="URL-গুলো" tone="green" /> : null}
        {step === STEP.steer ? <Pill className="dts-hop" x={midSteer[0]} y={midSteer[1]} en="pick OCAs" bn="OCA বাছাই" /> : null}
        {step === STEP.urls ? <Pill className="dts-hop" x={midSteer[0]} y={midSteer[1]} en="URLs" bn="URL-গুলো" tone="green" /> : null}

        {step >= STEP.steer ? (
          serving === "a" ? (
            <Pill className="dts-hop" x={midA[0]} y={midA[1]} en={`video · ${level} Mbps`} bn={`ভিডিও · ${level} Mbps`} tone="green" />
          ) : aDown && step >= STEP.fail ? (
            <Pill className="dts-hop" x={midA[0]} y={midA[1]} en="failed" bn="ব্যর্থ" />
          ) : (
            <Pill className="dts-hop" x={midA[0]} y={midA[1]} en={`${DISTANCE_MS.a} ms`} bn={`${DISTANCE_MS.a} ms`} tone={picked === "a" ? "green" : "paper"} />
          )
        ) : null}
        {step >= STEP.steer ? (
          serving === "b" ? (
            <Pill className="dts-hop" x={midB[0]} y={midB[1]} en={`video · ${level} Mbps`} bn={`ভিডিও · ${level} Mbps`} tone="green" />
          ) : (
            <Pill className="dts-hop" x={midB[0]} y={midB[1]} en={`${DISTANCE_MS.b} ms`} bn={`${DISTANCE_MS.b} ms`} tone={picked === "b" ? "green" : "paper"} />
          )
        ) : null}

        <Pill className="dts-hop" x={OCA_A.x} y={OCA_A.y - OCA_A.w * 1.155 - 18} en={noteA.en} bn={noteA.bn} tone={aDown ? "paper" : "green"} />
        <Pill className="dts-hop" x={OCA_B.x} y={OCA_B.y + OCA_B.w * 1.155 + 22} en={noteB.en} bn={noteB.bn} tone="green" />

        <text x={400} y={430} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
          {ladderOn ? <SvgT en={`speed ${bandwidth} Mbps → ${level} Mbps`} bn={`গতি ${bandwidth} Mbps → ${level} Mbps`} /> : <SvgT en="bitrate ladder (example)" bn="বিটরেট ধাপ (উদাহরণ)" />}
        </text>
        {LADDER.map((rung, i) => {
          const x = BAR_X0 + i * (BAR_W + BAR_GAP);
          const h = 10 + i * 8;
          const on = ladderOn && i === idx;
          const below = ladderOn && i < idx;
          return (
            <g key={rung} opacity={ladderOn ? 1 : 0.5}>
              <rect x={x} y={BASE - h} width={BAR_W} height={h} rx={4} fill={on ? "#4f9a58" : below ? "#cfe3b2" : "none"} stroke={on ? "#46413b" : "#c6bbac"} strokeWidth={on ? 2 : 1.5} strokeDasharray={on || below ? undefined : "4 4"} />
              <text x={x + BAR_W / 2} y={BASE + 15} textAnchor="middle" fontSize="11" fontWeight={on ? 800 : 500} fill="#34302b">
                {rung}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span>
            <T en="Bandwidth" bn="ব্যান্ডউইডথ" /> · {bandwidth} Mbps
          </span>
          <input
            type="range"
            min={MIN_BANDWIDTH}
            max={MAX_BANDWIDTH}
            step={1}
            value={bandwidth}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setBandwidth(v);
              onLive({ bandwidth: v, down });
            }}
          />
        </label>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={aDown}
          aria-label={toggleLabel}
          disabled={step >= STEP.fail}
          onClick={() => {
            const next = !down;
            setDown(next);
            onLive({ bandwidth, down: next });
          }}
        >
          {aDown ? <T en="Nearest OCA down" bn="কাছের OCA বন্ধ" /> : <T en="Fail nearest OCA" bn="কাছের OCA বন্ধ করুন" />}
        </button>
      </div>
    </div>
  );
}
