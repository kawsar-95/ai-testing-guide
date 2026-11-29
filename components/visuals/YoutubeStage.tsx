"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CHUNKS, FAILED_PART, partStates, partsDone, pickIndex, RUNGS, speedFor, SPEEDS, type PartState } from "@/lib/visuals/youtube";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CREATOR = { x: 105, y: 190 };
const BLOB = { x: 400, y: 170, w: 52 };
const TRANS = { x: 690, y: 170, w: 52 };
const VIEWER = { x: 105, y: 380 };
const CDN = { x: 400, y: 380, w: 52 };

/** The ends of each link, on the edge of the shapes. */
const UP_A = [192, 186] as const;
const UP_B = [338, 172] as const;
const RAW_A = [462, 170] as const;
const RAW_B = [628, 170] as const;
const ORIGIN_A = [400, 238] as const;
const ORIGIN_B = [400, 312] as const;
const PLAY_A = [192, 384] as const;
const PLAY_B = [338, 380] as const;

const CELL_X0 = 197;
const CELL_W = 24;
const CELL_GAP = 4;
const CELL_Y = 206;

const CELL: Record<PartState, { fill: string; glyph: string }> = {
  idle: { fill: "none", glyph: "" },
  sending: { fill: "#e0b040", glyph: "…" },
  ok: { fill: "#4f9a58", glyph: "✓" },
  failed: { fill: "#d0683a", glyph: "✗" },
};

const LADDER = { x: 655, y: 386 };
const rowY = (i: number) => 332 + (RUNGS.length - 1 - i) * 21;

/** The upload in parts, the versions, and the player that picks one by network speed. */
export function YoutubeStage({ step, reduced, onLive }: StageProps) {
  const [chosen, setChosen] = useState<number | undefined>(undefined);
  const speed = speedFor(step, chosen);
  const picked = pickIndex(speed);
  const pickedName = RUNGS[picked]?.name ?? "";
  const parts = partStates(step);
  const done = partsDone(step);
  const refused = step >= 7;
  const playing = step >= 5 && step <= 6;
  const showLadder = step >= 3 && step <= 6;
  const speedIndex = Math.max(0, SPEEDS.indexOf(speed));

  const label = useBn(
    `Upload in parts, versions and playback, step ${step + 1}, ${done} of ${CHUNKS} parts, playing ${pickedName}`,
    `অংশে আপলোড, সংস্করণ আর প্লেব্যাক, ধাপ ${step + 1}, ${CHUNKS}টির মধ্যে ${done}টি অংশ, চলছে ${pickedName}`,
  );
  const group = useBn("Viewer network", "দর্শকের নেটওয়ার্ক");
  const sliderLabel = useBn("Viewer network speed in Mbps", "দর্শকের নেটওয়ার্কের গতি, Mbps");

  const upState = refused ? "skipped" : step === 0 ? "idle" : step <= 2 ? "request" : "response";
  const rawState = step === 3 ? "request" : step >= 4 && step <= 6 ? "response" : "idle";
  const playState = playing ? "response" : "idle";
  const upPath = linkPath(UP_A, UP_B, 0);
  const rawPath = linkPath(RAW_A, RAW_B, 0);
  const playPath = linkPath(PLAY_A, PLAY_B, 0);

  const blobNote = refused
    ? { en: "refuses upload", bn: "আপলোড প্রত্যাখ্যান" }
    : step >= 4
      ? { en: "raw + versions", bn: "raw + সংস্করণ" }
      : step >= 1
        ? { en: "raw video", bn: "raw ভিডিও" }
        : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CREATOR.x} y={CREATOR.y + 28} w={104} active={step <= 2} />
        <Tile x={BLOB.x} y={BLOB.y + BLOB.w * 0.75} w={BLOB.w * 1.55} active={step === 1 || step === 2 || step === 4 || refused} />
        <Tile x={TRANS.x} y={TRANS.y + TRANS.w * 0.75} w={TRANS.w * 1.55} active={step === 3} />
        <Tile x={CDN.x} y={CDN.y + CDN.w * 0.75} w={CDN.w * 1.55} active={playing} />
        <Tile x={VIEWER.x} y={VIEWER.y + 28} w={104} active={playing} />
        {showLadder ? <Tile x={LADDER.x} y={LADDER.y} w={160} active={step >= 4} /> : null}

        <Link id="yt-link-up" from={UP_A} to={UP_B} state={upState} bend={0} />
        <Link id="yt-link-raw" from={RAW_A} to={RAW_B} state={rawState} bend={0} />
        <Link id="yt-link-origin" from={ORIGIN_A} to={ORIGIN_B} state={step >= 5 && step <= 6 ? "response" : "idle"} bend={0} />
        <Link id="yt-link-play" from={PLAY_A} to={PLAY_B} state={playState} bend={0} />
        {!reduced && (step === 1 || step === 2) ? <Traveller path={upPath} colour="#d0683a" /> : null}
        {!reduced && (step === 3 || step === 4) ? <Traveller path={rawPath} reverse={step === 4} colour={step === 4 ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && playing ? <Traveller path={playPath} reverse colour="#4f9a58" /> : null}

        {step >= 1 ? <Pill className="dts-hop" x={(UP_A[0] + UP_B[0]) / 2} y={(UP_A[1] + UP_B[1]) / 2} en={refused ? "refused" : `${done} / ${CHUNKS} parts`} bn={refused ? "প্রত্যাখ্যান" : `${done} / ${CHUNKS} অংশ`} /> : null}
        {step === 3 ? <Pill className="dts-hop" x={(RAW_A[0] + RAW_B[0]) / 2} y={RAW_A[1]} en="raw file" bn="raw ফাইল" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={(RAW_A[0] + RAW_B[0]) / 2} y={RAW_A[1]} en="versions" bn="সংস্করণ" tone="green" /> : null}
        {playing ? <Pill className="dts-hop" x={400} y={(ORIGIN_A[1] + ORIGIN_B[1]) / 2} en="behind the CDN" bn="CDN-এর পেছনে" /> : null}
        {playing ? <Pill className="dts-hop" x={(PLAY_A[0] + PLAY_B[0]) / 2} y={(PLAY_A[1] + PLAY_B[1]) / 2} en={`${speed} Mbps`} bn={`${speed} Mbps`} /> : null}
        {step === 6 ? <Pill className="dts-hop" x={(PLAY_A[0] + PLAY_B[0]) / 2} y={PLAY_A[1] + 36} en="no stall" bn="থামে না" tone="green" /> : null}

        {/* The parts of the file, one cell for each part. */}
        {Array.from({ length: CHUNKS }, (_, i) => {
          const state = parts[i] ?? "idle";
          const cell = CELL[state];
          const x = CELL_X0 + i * (CELL_W + CELL_GAP);
          return (
            <g key={i}>
              <rect x={x} y={CELL_Y} width={CELL_W} height={24} rx={5} fill={cell.fill} stroke={state === "idle" ? "#c6bbac" : "#46413b"} strokeWidth={1.5} strokeDasharray={state === "idle" ? "4 4" : undefined} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              <text x={x + CELL_W / 2} y={CELL_Y + 16.5} textAnchor="middle" fontSize="13" fontWeight="800" fill={state === "idle" ? "#34302b" : "#fffaf2"}>
                {state === "idle" ? `${i + 1}` : cell.glyph}
              </text>
            </g>
          );
        })}
        {step === 2 ? <Pill className="dts-hop" x={265} y={252} en={`only part ${FAILED_PART + 1} again`} bn={`শুধু অংশ ${FAILED_PART + 1} আবার`} /> : null}

        <IsoLaptop x={CREATOR.x} y={CREATOR.y} active={step <= 2} />
        <Pill x={CREATOR.x} y={CREATOR.y + 80} en="creator" bn="ক্রিয়েটর" tone="green" />
        {step <= 2 ? <Pill className="dts-hop" x={CREATOR.x} y={96} en="API: ID + signed link" bn="API: ID + সাইন লিঙ্ক" /> : null}
        {refused ? <Pill className="dts-hop" x={CREATOR.x} y={96} en="link expired" bn="লিঙ্কের মেয়াদ শেষ" /> : null}

        <IsoCube x={BLOB.x} y={BLOB.y} w={BLOB.w} tone="blue" icon="db" active={step === 1 || step === 2 || step === 4 || refused} lines={[<SvgT key="a" en="Blob" bn="ব্লব" />, <SvgT key="b" en="storage" bn="স্টোরেজ" />]} />
        {blobNote ? <Pill className="dts-hop" x={BLOB.x} y={BLOB.y - BLOB.w * 1.155 - 18} en={blobNote.en} bn={blobNote.bn} /> : null}

        <IsoCube x={TRANS.x} y={TRANS.y} w={TRANS.w} tone="violet" icon="server" active={step === 3} dim={step < 3} lines={[<SvgT key="a" en="Transcoding" bn="ট্রান্সকোডিং" />, <SvgT key="b" en="workers" bn="ওয়ার্কার" />]} />
        {step >= 3 && step <= 6 ? <Pill className="dts-hop" x={TRANS.x} y={TRANS.y - TRANS.w * 1.155 - 18} en="6 resolutions" bn="6টা রেজোলিউশন" /> : null}
        {step >= 4 && step <= 6 ? <Pill className="dts-hop" x={TRANS.x} y={258} en="manifest" bn="ম্যানিফেস্ট" tone="green" /> : null}

        <IsoCube x={CDN.x} y={CDN.y} w={CDN.w} tone="green" icon="globe" active={playing} dim={step < 5} lines={[<SvgT key="a" en="CDN" bn="CDN" />, <SvgT key="b" en="cache" bn="ক্যাশ" />]} />
        {playing ? <Pill className="dts-hop" x={CDN.x} y={CDN.y + CDN.w * 1.155 + 22} en="copies near you" bn="কাছের কপি" /> : null}

        <IsoLaptop x={VIEWER.x} y={VIEWER.y} active={playing} />
        <Pill x={VIEWER.x} y={VIEWER.y + 82} en="viewer" bn="দর্শক" tone="green" />
        {playing ? <Pill className="dts-hop" x={VIEWER.x} y={300} en={`playing · ${pickedName}`} bn={`চলছে · ${pickedName}`} tone="green" /> : null}

        {/* The versions the manifest lists. The picked one is the highest that fits the speed. */}
        {showLadder
          ? RUNGS.map((rung, i) => {
              const y = rowY(i);
              const isPicked = playing && i === picked;
              const fits = !playing || rung.mbps <= speed;
              const barW = 26 + i * 14;
              return (
                <g key={rung.name} opacity={fits ? 1 : 0.4}>
                  {isPicked ? <rect x={538} y={y - 11} width={236} height={22} rx={11} fill="#cfe3b2" stroke="#4f9a58" strokeWidth={2} /> : null}
                  <text x={550} y={y + 4.5} fontSize="12" fontWeight="800" fill="#1d1b18">
                    <SvgT en={rung.name} bn={rung.name} />
                  </text>
                  <rect x={596} y={y - 7} width={barW} height={14} rx={4} fill={isPicked ? "#4f9a58" : "#e3d8c8"} stroke="#46413b" strokeWidth={1.5} />
                  <text x={596 + barW + 8} y={y + 4} fontSize="11" fontWeight="600" fill="#34302b">
                    <SvgT en={`${rung.mbps} Mbps`} bn={`${rung.mbps} Mbps`} />
                  </text>
                  {isPicked ? (
                    <text x={762} y={y + 5} textAnchor="end" fontSize="13" fontWeight="800" fill="#2f6b38">
                      ✓
                    </text>
                  ) : null}
                </g>
              );
            })
          : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span>
            <T en="Network speed" bn="নেটওয়ার্কের গতি" />
          </span>
          <input
            type="range"
            min={0}
            max={SPEEDS.length - 1}
            step={1}
            value={speedIndex}
            aria-label={sliderLabel}
            onChange={(event) => {
              const next = SPEEDS[Number(event.target.value)] ?? SPEEDS[0]!;
              setChosen(next);
              onLive(next);
            }}
          />
          <span aria-hidden="true">{speed} Mbps</span>
        </label>
      </div>
    </div>
  );
}
