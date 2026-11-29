"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { FILE_NAME, LAYER_MB, containerState, fileWhere, readOnlyLayers, writableKb, writableLayers } from "@/lib/visuals/docker-basics";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

/** The places on the stage (800 x 510). */
const LAPTOP = { x: 90, y: 400 };
const DAEMON = { x: 330, y: 330, w: 52 };
const REGISTRY = { x: 330, y: 110, w: 50 };
const CONTAINER = { x: 530, y: 140, w: 44 };
const STACK = { x: 530, w: 84, thick: 22 };
const VOLUME = { x: 700, y: 140 };

const WRITE_Y = 292;
const layerY = (i: number) => 410 - i * 30;

/** Link end points, on the edge of each shape. */
const L1: readonly [Pt, Pt] = [[151, 367], [269, 343]]; // client -> daemon
const L2: readonly [Pt, Pt] = [[330, 268], [330, 172]]; // daemon -> registry
const L3: readonly [Pt, Pt] = [[392, 128], [440, 300]]; // registry -> layers
const L4: readonly [Pt, Pt] = [[392, 338], [440, 338]]; // daemon -> container
const L5: readonly [Pt, Pt] = [[582, 140], [656, 140]]; // container -> volume

/** Middle of a curved link (bend 0.18 puts the curve half of 0.18 off the straight line). */
function mid(a: Pt, b: Pt, bend = 0.18): Pt {
  const h = bend / 2;
  return [Math.round(((a[0] + b[0]) / 2 - (b[1] - a[1]) * h) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * h) * 100) / 100];
}

/** One flat slab of an isometric stack: a top and two sides. (x, y) is the middle of the top. */
function Slab({ x, y, w, t, top, left, right, opacity = 1 }: { x: number; y: number; w: number; t: number; top: string; left: string; right: string; opacity?: number }) {
  const h = w / 2;
  return (
    <g opacity={opacity}>
      <polygon points={`${x - w},${y} ${x},${y + h} ${x},${y + h + t} ${x - w},${y + t}`} fill={left} stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={`${x + w},${y} ${x},${y + h} ${x},${y + h + t} ${x + w},${y + t}`} fill={right} stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={`${x},${y - h} ${x + w},${y} ${x},${y + h} ${x - w},${y}`} fill={top} stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
    </g>
  );
}

/** A small flat file mark lying on a surface. */
function FileMark({ x, y, w }: { x: number; y: number; w: number }) {
  const h = w / 2;
  return <polygon points={`${x},${y - h} ${x + w},${y} ${x},${y + h} ${x - w},${y}`} fill="#cfe3b2" stroke="#1d1b18" strokeWidth="2" strokeLinejoin="round" />;
}

/** A cylinder for the volume. (x, y) is the middle of the body. */
function Cylinder({ x, y, on }: { x: number; y: number; on: boolean }) {
  const dash = on ? undefined : "5 5";
  return (
    <g opacity={on ? 1 : 0.5}>
      <path d={`M${x - 40} ${y - 27}V${y + 27}A40 13 0 0 0 ${x + 40} ${y + 27}V${y - 27}Z`} fill="#a9d08a" stroke="#46413b" strokeWidth="2.2" strokeDasharray={dash} strokeLinejoin="round" />
      <ellipse cx={x} cy={y - 27} rx="40" ry="13" fill="#eaf4d8" stroke="#46413b" strokeWidth="2.2" strokeDasharray={dash} />
    </g>
  );
}

/** The words of the file pill at a step. */
function fileNote(step: number, volume: boolean): { en: string; bn: string; good: boolean } | null {
  if (step < 4) return null;
  if (volume) {
    if (step <= 5) return { en: `${FILE_NAME} on the volume`, bn: `${FILE_NAME} ভলিউমে`, good: true };
    if (step === 6) return { en: `${FILE_NAME}: safe`, bn: `${FILE_NAME}: নিরাপদ`, good: true };
    return { en: `${FILE_NAME}: still there`, bn: `${FILE_NAME}: এখনও আছে`, good: true };
  }
  if (step === 4) return { en: `${FILE_NAME} on top layer`, bn: `${FILE_NAME} ওপরের লেয়ারে`, good: false };
  if (step === 5) return { en: `${FILE_NAME}: kept`, bn: `${FILE_NAME}: রাখা আছে`, good: false };
  if (step === 6) return { en: `${FILE_NAME}: lost`, bn: `${FILE_NAME}: হারিয়েছে`, good: false };
  return { en: `${FILE_NAME}: not there`, bn: `${FILE_NAME}: নেই`, good: false };
}

const COMMANDS: Readonly<Record<number, string>> = { 0: "docker run", 5: "docker stop", 6: "docker rm", 7: "docker run" };

/** Layers of an image, one writable layer on top, and what a remove does to a file, with a volume switch. */
export function DockerBasicsStage({ step, reduced, onLive }: StageProps) {
  const [volume, setVolume] = useState(false);
  const ro = readOnlyLayers(step);
  const wl = writableLayers(step);
  const state = containerState(step);
  const where = fileWhere(step, volume);
  const kb = writableKb(step, volume);
  const command = COMMANDS[step] ?? null;
  const note = fileNote(step, volume);
  const pulling = step === 1;
  const label = useBn("Docker image layers, the writable layer, and a volume", "Docker ইমেজ লেয়ার, writable লেয়ার আর একটা ভলিউম");
  const group = useBn("Volume", "ভলিউম");
  const noVolume = useBn("No volume", "ভলিউম নেই");
  const withVolume = useBn("Volume mounted", "ভলিউম লাগানো");

  const l1Mid = mid(L1[0], L1[1]);
  const l2Mid = mid(L2[0], L2[1]);
  const containerOn = state === "running" || state === "stopped";
  const imageChanged = step >= 6;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={command !== null} />
        <Tile x={DAEMON.x} y={DAEMON.y + DAEMON.w * 0.75} w={DAEMON.w * 1.55} active={step === 3} />
        <Tile x={REGISTRY.x} y={REGISTRY.y + REGISTRY.w * 0.75} w={REGISTRY.w * 1.55} active={step === 1} />
        <Tile x={CONTAINER.x} y={CONTAINER.y + CONTAINER.w * 0.75} w={CONTAINER.w * 1.55} active={state === "running" && step !== 7 && step >= 3} />
        <Tile x={STACK.x} y={432} w={120} active={step === 2} />
        <Tile x={VOLUME.x} y={175} w={70} active={volume && step >= 4 && step <= 5} />

        <Link id="docker-link-client" from={L1[0]} to={L1[1]} state={command ? "request" : "idle"} />
        <Link id="docker-link-pull" from={L2[0]} to={L2[1]} state={pulling ? "request" : "idle"} />
        <Link id="docker-link-layers" from={L3[0]} to={L3[1]} state={pulling ? "response" : "idle"} />
        <Link id="docker-link-create" from={L4[0]} to={L4[1]} state={step === 3 ? "request" : "idle"} bend={0} />
        {volume ? <Link id="docker-link-mount" from={L5[0]} to={L5[1]} state={containerOn ? "response" : "idle"} bend={0} /> : null}
        {!reduced && command ? <Traveller path={linkPath(L1[0], L1[1])} colour="#d0683a" /> : null}
        {!reduced && pulling ? <Traveller path={linkPath(L2[0], L2[1])} colour="#d0683a" /> : null}
        {!reduced && pulling ? <Traveller path={linkPath(L3[0], L3[1])} colour="#4f9a58" /> : null}
        {!reduced && step === 3 ? <Traveller path={linkPath(L4[0], L4[1], 0)} colour="#d0683a" /> : null}
        {command ? <Pill className="dts-hop" x={l1Mid[0]} y={l1Mid[1]} en={command} bn={command} /> : null}
        {pulling ? <Pill className="dts-hop" x={l2Mid[0]} y={l2Mid[1]} en="pull" bn="পুল (pull)" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={command !== null} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="docker · client" bn="docker · ক্লায়েন্ট" tone="green" />

        <IsoCube x={DAEMON.x} y={DAEMON.y} w={DAEMON.w} tone="violet" icon="server" active={step === 3 || command !== null} lines={[<SvgT key="d" en="Docker" bn="Docker" />, <SvgT key="n" en="daemon" bn="ডেমন" />]} />
        <IsoCube x={REGISTRY.x} y={REGISTRY.y} w={REGISTRY.w} tone="blue" icon="globe" active={pulling} dim={step === 0} lines={[<SvgT key="r" en="Registry" bn="রেজিস্ট্রি" />, <SvgT key="h" en="Docker Hub" bn="Docker Hub" />]} />

        {Array.from({ length: ro }, (_, i) => {
          const en = `layer ${i + 1} · ${LAYER_MB[i]} MB`;
          const bn = `লেয়ার ${i + 1} · ${LAYER_MB[i]} MB`;
          const width = Math.max(en.length, bn.length) * 7.4 + 24;
          return (
            <g key={i}>
              <Slab x={STACK.x} y={layerY(i)} w={STACK.w} t={STACK.thick} top="#e8f1fb" left="#9dbde4" right="#86a8d2" opacity={pulling ? 0.4 : 1} />
              {step >= 2 ? <Pill className="dts-hop" x={Math.round((612 + width / 2) * 100) / 100} y={layerY(i)} en={en} bn={bn} /> : null}
            </g>
          );
        })}
        {ro > 0 && step >= 2 ? <Pill className="dts-hop" x={400} y={466} en={imageChanged ? "image: unchanged" : "image · read-only"} bn={imageChanged ? "ইমেজ: অপরিবর্তিত" : "ইমেজ · শুধু পড়া"} tone={imageChanged ? "green" : "paper"} /> : null}

        {wl > 0 ? <Slab x={STACK.x} y={WRITE_Y} w={STACK.w} t={10} top="#fff1c4" left="#f0c460" right="#e0b04c" /> : null}
        {where === "writable" ? <FileMark x={STACK.x} y={WRITE_Y} w={24} /> : null}
        {wl > 0 ? <Pill className="dts-hop" x={679.5} y={WRITE_Y} en={`writable · ${kb} KB`} bn={`লেখা যায় · ${kb} KB`} /> : null}
        {step === 6 ? <Pill className="dts-hop" x={694} y={WRITE_Y} en="writable layer gone" bn="writable মুছে গেছে" /> : null}

        {state !== "none" ? (
          <IsoCube x={CONTAINER.x} y={CONTAINER.y} w={CONTAINER.w} tone={state === "stopped" ? "violet" : "yellow"} icon="server" active={state === "running" && (step === 3 || step === 4 || step === 7)} dim={state === "removed"} lines={[<SvgT key="c" en="Container" bn="কন্টেইনার" />]} />
        ) : null}
        {state === "running" ? <Pill className="dts-hop" x={530} y={214} en="running" bn="চলছে" tone="green" /> : null}
        {state === "stopped" ? <Pill className="dts-hop" x={530} y={214} en="stopped" bn="থেমেছে" /> : null}
        {state === "removed" ? <Pill className="dts-hop" x={530} y={214} en="removed" bn="মুছে ফেলা" /> : null}

        <Cylinder x={VOLUME.x} y={VOLUME.y} on={volume} />
        {where === "volume" ? <FileMark x={VOLUME.x} y={VOLUME.y - 27} w={16} /> : null}
        <Pill x={VOLUME.x} y={78} en={volume ? "volume" : "no volume"} bn={volume ? "ভলিউম" : "ভলিউম নেই"} tone={volume ? "green" : "paper"} />
        {note ? <Pill className="dts-hop" x={660} y={232} en={note.en} bn={note.bn} tone={note.good ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!volume} aria-label={noVolume} onClick={() => { setVolume(false); onLive(false); }}>
          <T en="No volume" bn="ভলিউম নেই" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={volume} aria-label={withVolume} onClick={() => { setVolume(true); onLive(true); }}>
          <T en="Volume mounted" bn="ভলিউম লাগানো" />
        </button>
      </div>
    </div>
  );
}
