"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BITRATES, BUFFER_MAX, DEFAULT_SPEED, MAX_SPEED, MIN_SPEED, SPEED_STEP, sceneFor, type Bitrate } from "@/lib/visuals/spotify-play-bitrate";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 200 };
const API = { x: 400, y: 110, w: 50 };
const CDN = { x: 690, y: 200, w: 52 };

const A1 = [190, 165] as const;
const B1 = [API.x - API.w - 10, API.y + 22] as const;
const A3 = [LAPTOP.x + 92, LAPTOP.y + 8] as const;
const B3 = [CDN.x - CDN.w - 10, CDN.y + 8] as const;

/** Ladder of bitrates: bars start at BAR_X and grow 0.7 px for each kbps. */
const BAR_X = 130;
const BAR_K = 0.7;
const ROW_Y = [335, 375, 415] as const;
const USE: Record<Bitrate, { en: string; bn: string }> = {
  320: { en: "premium", bn: "প্রিমিয়াম" },
  128: { en: "standard", bn: "স্ট্যান্ডার্ড" },
  64: { en: "mobile data", bn: "মোবাইল ডেটা" },
};

/** Buffer track: 8 px for each second, so 30 s is 240 px. */
const TRACK_X = 500;
const PX_PER_S = 8;

/** A small extruded bar, so the bars match the isometric look. */
function Bar({ x, y, w, h, fill, dash, stroke = "#46413b" }: { x: number; y: number; w: number; h: number; fill: string; dash?: boolean; stroke?: string }) {
  const d = 7;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} />
      <polygon points={`${x},${y} ${x + d},${y - d * 0.6} ${x + w + d},${y - d * 0.6} ${x + w},${y}`} fill={fill} />
      <polygon points={`${x},${y} ${x + d},${y - d * 0.6} ${x + w + d},${y - d * 0.6} ${x + w},${y}`} fill="#ffffff" opacity="0.45" />
      <polygon points={`${x + w},${y} ${x + w + d},${y - d * 0.6} ${x + w + d},${y + h - d * 0.6} ${x + w},${y + h}`} fill="#1d1b18" opacity="0.14" />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={stroke} strokeWidth="1.8" strokeDasharray={dash ? "4 3" : undefined} strokeLinejoin="round" />
    </g>
  );
}

/** The play request, the audio path and the bitrate that follows the network. */
export function SpotifyPlayBitrateStage({ step, reduced, onLive }: StageProps) {
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const scene = sceneFor(step, speed);
  const bitrate = scene.bitrate;
  const audioFlows = step >= 3 && step <= 6;
  const askApi = step <= 1 || step === 7;
  const signedBack = step === 2;
  const expired = step === 7;
  const dropped = step >= 5;
  const markerX = BAR_X + BAR_K * scene.speed;
  const markerPillX = Math.min(markerX, 330);
  const bufferColour = scene.buffer < 5 ? "#d0683a" : "#4f9a58";
  const stayColour = scene.stay < 5 ? "#d0683a" : "#c6bbac";
  const panelOpacity = step < 3 ? 0.55 : 1;

  const label = useBn(
    `Play request and audio path. Bitrate ${bitrate} kbps, buffer ${scene.buffer} seconds, network ${scene.speed} kbps`,
    `প্লে অনুরোধ ও অডিওর পথ। বিটরেট ${bitrate} kbps, বাফার ${scene.buffer} s, নেটওয়ার্ক ${scene.speed} kbps`,
  );
  const group = useBn("Network speed", "নেটওয়ার্কের গতি");
  const sliderLabel = useBn("Network speed after the drop, in kbps", "সিগন্যাল কমার পরে নেটওয়ার্কের গতি, kbps-এ");
  const sliderText = useBn(`${speed} kbps`, `${speed} kbps`);

  const path1 = linkPath(A1, B1);
  const path3 = linkPath(A3, B3, 0);
  const link1State = signedBack ? "response" : askApi ? "request" : "idle";
  const link3State = audioFlows ? "response" : expired ? "skipped" : "idle";
  const mid1: readonly [number, number] = [(A1[0] + B1[0]) / 2, (A1[1] + B1[1]) / 2 - 14];
  const mid3: readonly [number, number] = [(A3[0] + B3[0]) / 2, A3[1]];

  const link1Pill =
    step === 0
      ? { en: "GET /songs/{id}", bn: "GET /songs/{id}" }
      : step === 1
        ? { en: "check the user", bn: "ব্যবহারকারী দেখা" }
        : step === 2
          ? { en: "signed URL", bn: "signed URL" }
          : expired
            ? { en: "new link?", bn: "নতুন লিংক?" }
            : null;
  const apiNote =
    step === 1
      ? { en: "JWT ✓ · SQL read", bn: "JWT ✓ · SQL পড়া" }
      : step === 2
        ? { en: "signed URL made", bn: "signed URL তৈরি" }
        : expired
          ? { en: "needs a new link", bn: "নতুন লিংক দিতে হবে" }
          : null;
  const laptopNote =
    scene.url === "signed" ? { en: "has signed URL", bn: "signed URL আছে" } : expired ? { en: "URL expired", bn: "URL-এর মেয়াদ শেষ" } : null;
  const link3Pill = audioFlows
    ? { en: `${bitrate} kbps · ${scene.chunkKB} KB`, bn: `${bitrate} kbps · ${scene.chunkKB} KB` }
    : expired
      ? { en: "link expired", bn: "লিংক শেষ" }
      : null;
  const status = scene.rebuffer
    ? { en: "rebuffering", bn: "রিবাফারিং" }
    : step < 3
      ? { en: "no audio yet", bn: "এখনো অডিও নেই" }
      : step === 3
        ? { en: "filling buffer", bn: "বাফার ভরছে" }
        : { en: "playing", bn: "চলছে" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 2 || expired} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step === 1 || step === 2} />
        <Tile x={CDN.x} y={CDN.y + CDN.w * 0.75} w={CDN.w * 1.55} active={audioFlows} />

        {/* Panels for the bitrate ladder and the buffer. */}
        <g opacity={panelOpacity}>
          <rect x={20} y={300} width={430} height={188} rx={16} fill="#dfeccb" fillOpacity="0.5" stroke="#b2d491" strokeWidth="1.5" />
          <rect x={470} y={300} width={310} height={188} rx={16} fill="#dfeccb" fillOpacity="0.5" stroke="#b2d491" strokeWidth="1.5" />
        </g>

        <Link id="sp-link-api" from={A1} to={B1} state={link1State} />
        {!reduced && (askApi || signedBack) ? <Traveller path={path1} reverse={signedBack} colour={signedBack ? "#4f9a58" : "#d0683a"} /> : null}
        {link1Pill ? <Pill className="dts-hop" x={mid1[0]} y={mid1[1]} en={link1Pill.en} bn={link1Pill.bn} tone={signedBack ? "green" : "paper"} /> : null}

        <Link id="sp-link-audio" from={A3} to={B3} state={link3State} bend={0} />
        {!reduced && audioFlows ? <Traveller path={path3} reverse colour="#4f9a58" /> : null}
        {link3Pill ? <Pill className="dts-hop" x={mid3[0]} y={mid3[1]} en={link3Pill.en} bn={link3Pill.bn} tone={audioFlows ? "green" : "paper"} /> : null}
        {step === 5 ? <Pill className="dts-hop" x={mid3[0]} y={mid3[1] + 38} en="signal drops" bn="সিগন্যাল কমেছে" /> : null}
        {step === 6 ? <Pill className="dts-hop" x={mid3[0]} y={mid3[1] + 38} en={`switched to ${bitrate}`} bn={`বদলে ${bitrate}`} tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 2 || expired} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · app" bn="আপনি · অ্যাপ" tone="green" />
        {laptopNote ? <Pill className="dts-hop" x={LAPTOP.x} y={108} en={laptopNote.en} bn={laptopNote.bn} tone={expired ? "paper" : "green"} /> : null}

        <IsoCube x={API.x} y={API.y} w={API.w} tone="violet" icon="server" active={step === 1 || step === 2} dim={step >= 3 && !expired} lines={[<SvgT key="a" en="API" bn="API" />, <SvgT key="b" en="server" bn="সার্ভার" />]} />
        {apiNote ? <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en={apiNote.en} bn={apiNote.bn} /> : null}

        <IsoCube x={CDN.x} y={CDN.y} w={CDN.w} tone="blue" icon="globe" active={audioFlows} dim={step < 3 || expired} lines={[<SvgT key="a" en="CDN" bn="CDN" />, <SvgT key="b" en="blob store" bn="ব্লব স্টোর" />]} />
        {step >= 3 ? <Pill className="dts-hop" x={CDN.x} y={CDN.y - CDN.w * 1.155 - 18} en={expired ? "403 for old link" : "audio chunks"} bn={expired ? "পুরোনো লিংকে ব্যর্থ" : "অডিও চাঙ্ক"} /> : null}

        {/* The ladder of bitrates, with the network speed marked on it. */}
        <g opacity={panelOpacity}>
          <text x={36} y={322} fontSize="12" fontWeight="800" fill="#1d1b18">
            <SvgT en="bitrate · one song, three files" bn="বিটরেট · একটা গান, তিনটা ফাইল" />
          </text>
          {BITRATES.map((b, i) => {
            const y = ROW_Y[i] ?? 335;
            const chosen = step >= 3 && b === bitrate;
            const fits = b <= scene.speed;
            const fill = step < 3 ? "#efe4d3" : chosen ? "#4f9a58" : fits ? "#dfeccb" : "#f4d9c8";
            return (
              <g key={b}>
                <text x={36} y={y + 10} fontSize="12" fontWeight="800" fill="#1d1b18">
                  <SvgT en={`${b} kbps`} bn={`${b} kbps`} />
                </text>
                <text x={36} y={y + 23} fontSize="10.5" fill="#34302b">
                  <SvgT en={USE[b].en} bn={USE[b].bn} />
                </text>
                <Bar x={BAR_X} y={y} w={BAR_K * b} h={22} fill={fill} dash={step >= 3 && !fits} stroke={step >= 3 && !fits ? "#d0683a" : "#46413b"} />
              </g>
            );
          })}
          {step >= 3 ? (
            <g>
              <line x1={markerX} y1={328} x2={markerX} y2={442} stroke="#d0683a" strokeWidth="2.5" strokeDasharray="5 4" />
              <Pill className="dts-hop" x={markerPillX} y={464} en={`network · ${scene.speed} kbps`} bn={`নেটওয়ার্ক · ${scene.speed} kbps`} tone={dropped && scene.speed < 320 ? "paper" : "green"} />
            </g>
          ) : null}
        </g>

        {/* The buffer: seconds of sound that the app has loaded and not yet played. */}
        <g opacity={panelOpacity}>
          <Pill x={625} y={330} en={`buffer · ${scene.buffer} / ${BUFFER_MAX} s`} bn={`বাফার · ${scene.buffer} / ${BUFFER_MAX} s`} />
          <Bar x={TRACK_X} y={352} w={BUFFER_MAX * PX_PER_S} h={24} fill="#fffaf2" />
          {scene.buffer > 0 ? <Bar x={TRACK_X} y={352} w={scene.buffer * PX_PER_S} h={24} fill={bufferColour} /> : null}
          {step >= 6 ? (
            <g>
              <Bar x={TRACK_X} y={392} w={BUFFER_MAX * PX_PER_S} h={10} fill="#fffaf2" stroke="#c6bbac" />
              {scene.stay > 0 ? <Bar x={TRACK_X} y={392} w={scene.stay * PX_PER_S} h={10} fill={stayColour} stroke="#8a8174" /> : null}
              <Pill className="dts-hop" x={625} y={424} en={`stay at 320 · ${scene.stay} s`} bn={`320-এ থাকলে · ${scene.stay} s`} tone="paper" />
            </g>
          ) : null}
          <Pill x={625} y={462} en={status.en} bn={status.bn} tone={scene.rebuffer || step < 3 ? "paper" : "green"} />
        </g>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span>
            <T en="Network speed after the drop" bn="সিগন্যাল কমার পরে নেটওয়ার্কের গতি" />
          </span>
          <input
            type="range"
            min={MIN_SPEED}
            max={MAX_SPEED}
            step={SPEED_STEP}
            value={speed}
            aria-label={sliderLabel}
            aria-valuetext={sliderText}
            onChange={(e) => {
              const v = Number(e.currentTarget.value);
              setSpeed(v);
              onLive(v);
            }}
          />
          <output>{speed} kbps</output>
        </label>
      </div>
    </div>
  );
}
