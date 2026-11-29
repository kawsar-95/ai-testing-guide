"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { containerAlive, layerFiles, newContainerSees, parseMount, storeFiles, type Mount } from "@/lib/visuals/docker-volume-vs-writable-layer";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };
type Spot = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: readonly [Text, Text] };

const A: Spot = { x: 140, y: 255, w: 54, tone: "yellow", icon: "server", face: [{ en: "Container", bn: "কনটেইনার" }, { en: "A", bn: "A" }] };
const B: Spot = { x: 700, y: 255, w: 54, tone: "yellow", icon: "server", face: [{ en: "Container", bn: "কনটেইনার" }, { en: "B", bn: "B" }] };
const LAYER: Spot = { x: 440, y: 95, w: 50, tone: "violet", icon: "db", face: [{ en: "Writable", bn: "রাইটেবল" }, { en: "layer", bn: "লেয়ার" }] };
const VOLUME: Spot = { x: 440, y: 255, w: 50, tone: "blue", icon: "db", face: [{ en: "Volume", bn: "ভলিউম" }, { en: "myvol2", bn: "myvol2" }] };
const HOST: Spot = { x: 440, y: 415, w: 50, tone: "green", icon: "globe", face: [{ en: "Host", bn: "হোস্ট" }, { en: "folder", bn: "ফোল্ডার" }] };

/** Where a link starts or ends: on the edge of the cube, toward the other end. Rounded to 2 decimals. */
function anchor(from: Spot, toward: Spot): readonly [number, number] {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = from.w + 10;
  return [Math.round((from.x + (dx / len) * r) * 100) / 100, Math.round((from.y + (dy / len) * r) * 100) / 100];
}

/** The middle of the curve that linkPath draws (a quadratic curve), for a pill. */
function midOf(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.18;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.18;
  return [Math.round((0.25 * a[0] + 0.5 * cx + 0.25 * b[0]) * 100) / 100, Math.round((0.25 * a[1] + 0.5 * cy + 0.25 * b[1]) * 100) / 100];
}

const files = (n: number): Text => ({ en: `${n} files`, bn: `${n} ফাইল` });

function layerNote(step: number): Text {
  return layerFiles(step) > 0 ? files(layerFiles(step)) : { en: "0 files · gone", bn: "0 ফাইল · শেষ" };
}

function storeNote(step: number, mount: Mount): Text | null {
  const n = storeFiles(step, mount);
  if (step < 1) return null;
  if (step === 1) return { en: "mounted · 0 files", bn: "মাউন্ট হয়েছে · 0 ফাইল" };
  if (mount === "volume") {
    if (step === 2) return files(n);
    if (step < 5) return { en: `${n} files · kept`, bn: `${n} ফাইল · থাকে` };
    return { en: "stays until volume rm", bn: "volume rm পর্যন্ত থাকে" };
  }
  if (mount === "bind-ro") {
    return step === 2 ? { en: "ro: write prevented", bn: "ro: লেখা বন্ধ" } : { en: "host unchanged", bn: "হোস্ট অপরিবর্তিত" };
  }
  return step === 2 ? { en: `host changed · ${n}`, bn: `হোস্ট বদলাল · ${n}` } : { en: `${n} files on host`, bn: `হোস্টে ${n} ফাইল` };
}

/** One container, a writable layer, and a volume or a bind mount; remove the container and see what stays. */
export function DockerVolumeVsWritableLayerStage({ step, reduced, onLive }: StageProps) {
  const [mount, setMount] = useState<Mount>("volume");
  const alive = containerAlive(step);
  const showB = step >= 4;
  const store = mount === "volume" ? VOLUME : HOST;
  const seen = newContainerSees(step, mount);
  const written = mount !== "bind-ro";
  const note = storeNote(step, mount);

  const aLayer = anchor(A, LAYER);
  const layerA = anchor(LAYER, A);
  const aStore = anchor(A, store);
  const storeA = anchor(store, A);
  const storeB = anchor(store, B);
  const bStore = anchor(B, store);
  const layerLabel = layerNote(step);
  const writeText: Text = { en: "write", bn: "লেখা" };
  const readText: Text = { en: "read", bn: "পড়া" };
  const roText: Text = { en: "ro", bn: "ro · বন্ধ" };
  const removedText: Text = { en: "removed", bn: "মুছে ফেলা" };
  const midLayer = midOf(aLayer, layerA);
  const midStore = midOf(aStore, storeA);
  const midB = midOf(storeB, bStore);
  const writeLayer = step === 0;
  const writeStore = step === 2 && written;

  const label = useBn("A container, its writable layer, a volume and a host folder", "একটা কনটেইনার, তার writable layer, একটা ভলিউম আর একটা হোস্ট ফোল্ডার");
  const groupLabel = useBn("Mount type", "মাউন্টের ধরন");
  const volumeLabel = useBn("Volume", "ভলিউম");
  const bindLabel = useBn("Bind mount", "বাইন্ড মাউন্ট");
  const roLabel = useBn("Bind mount, read-only", "বাইন্ড মাউন্ট, শুধু পড়া");

  const pick = (next: Mount) => {
    setMount(next);
    onLive(next);
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 520" fontFamily="inherit">
        <IsoDefs />
        {[A, LAYER, VOLUME, HOST].map((s, i) => (
          <Tile key={i} x={s.x} y={s.y + s.w * 0.75} w={s.w * 1.55} active={i === 0 ? alive : false} />
        ))}
        <Tile x={B.x} y={B.y + B.w * 0.75} w={B.w * 1.55} active={showB} />

        <Link id="vwl-link-layer" from={aLayer} to={layerA} state={writeLayer ? "request" : alive ? "idle" : "skipped"} />
        {writeLayer && !reduced ? <Traveller path={linkPath(aLayer, layerA)} colour="#d0683a" /> : null}
        {writeLayer ? <Pill className="dts-hop" x={midLayer[0]} y={midLayer[1]} en={writeText.en} bn={writeText.bn} /> : null}

        {step >= 1 ? <Link id="vwl-link-store" from={aStore} to={storeA} state={writeStore ? "request" : alive ? "idle" : "skipped"} /> : null}
        {writeStore && !reduced ? <Traveller path={linkPath(aStore, storeA)} colour="#d0683a" /> : null}
        {writeStore ? <Pill className="dts-hop" x={midStore[0]} y={midStore[1]} en={writeText.en} bn={writeText.bn} /> : null}
        {step === 2 && !written ? <Pill className="dts-hop" x={midStore[0]} y={midStore[1]} en={roText.en} bn={roText.bn} /> : null}

        {showB ? <Link id="vwl-link-b" from={storeB} to={bStore} state={seen > 0 ? "response" : "idle"} /> : null}
        {showB && seen > 0 && !reduced ? <Traveller path={linkPath(storeB, bStore)} colour="#4f9a58" /> : null}
        {showB ? <Pill className="dts-hop" x={midB[0]} y={midB[1]} en={readText.en} bn={readText.bn} tone={seen > 0 ? "green" : "paper"} /> : null}

        <IsoCube x={A.x} y={A.y} w={A.w} tone={A.tone} icon={A.icon} active={alive} dim={!alive} lines={A.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        <IsoCube x={B.x} y={B.y} w={B.w} tone={B.tone} icon={B.icon} active={showB} dim={!showB} lines={B.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        <IsoCube x={LAYER.x} y={LAYER.y} w={LAYER.w} tone={LAYER.tone} icon={LAYER.icon} active={step === 0} dim={!alive} lines={LAYER.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        <IsoCube x={VOLUME.x} y={VOLUME.y} w={VOLUME.w} tone={VOLUME.tone} icon={VOLUME.icon} active={mount === "volume" && step >= 1} dim={mount !== "volume" || step < 1} lines={VOLUME.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        <IsoCube x={HOST.x} y={HOST.y} w={HOST.w} tone={HOST.tone} icon={HOST.icon} active={mount !== "volume" && step >= 1} dim={mount === "volume" || step < 1} lines={HOST.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />

        <Pill className="dts-hop" x={LAYER.x} y={LAYER.y + LAYER.w * 1.155 + 22} en={layerLabel.en} bn={layerLabel.bn} />
        {note ? <Pill className="dts-hop" x={store.x} y={store.y + store.w * 1.155 + 22} en={note.en} bn={note.bn} tone={step >= 3 && storeFiles(step, mount) > 0 ? "green" : "paper"} /> : null}
        {!alive ? <Pill className="dts-hop" x={A.x} y={A.y + A.w * 1.155 + 22} en={removedText.en} bn={removedText.bn} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <button type="button" className="btn btn-outline" aria-pressed={mount === "volume"} aria-label={volumeLabel} onClick={() => pick("volume")}>
          <T en="Volume" bn="ভলিউম" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mount === "bind"} aria-label={bindLabel} onClick={() => pick("bind")}>
          <T en="Bind mount" bn="বাইন্ড মাউন্ট" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mount === "bind-ro"} aria-label={roLabel} onClick={() => pick("bind-ro")}>
          <T en="Bind mount · ro" bn="বাইন্ড মাউন্ট · ro" />
        </button>
      </div>
    </div>
  );
}
