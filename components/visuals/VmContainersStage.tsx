"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  APP_MB,
  DEFAULT_APPS,
  GUEST_OS_MB,
  HOST_OS_MB,
  MAX_APPS,
  MIN_APPS,
  CONTAINER_KERNELS,
  clampApps,
  containerBlast,
  containerMemoryMb,
  gb,
  hasCgroups,
  hasFlaw,
  hasGuestOs,
  hasHypervisor,
  hasImage,
  hasNamespaces,
  hasSharedKernel,
  vmKernels,
  vmMemoryMb,
} from "@/lib/visuals/vm-containers";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type BoxTone = "grey" | "violet" | "green" | "yellow" | "red";
const BOX: Record<BoxTone, { top: string; left: string; right: string }> = {
  grey: { top: "#f4ece0", left: "#e3d8c8", right: "#d0c3af" },
  violet: { top: "#f2ebfa", left: "#d9c9ef", right: "#bfa8e0" },
  green: { top: "#eaf4d8", left: "#c3e0a4", right: "#a9d08a" },
  yellow: { top: "#fff1c4", left: "#f6d684", right: "#e3b94e" },
  red: { top: "#fbd9cc", left: "#eea282", right: "#d4805c" },
};

const r2 = (n: number) => Math.round(n * 100) / 100;

/** A flat or tall isometric box: (x, y) is the middle of its base, hw the half width, hh the half depth, h the height. */
function Box({ x, y, hw, hh, h, tone, edge = "#46413b", sw = 1.8, soft = false }: { x: number; y: number; hw: number; hh: number; h: number; tone: BoxTone; edge?: string; sw?: number; soft?: boolean }) {
  const c = BOX[tone];
  const left = `${x - hw},${y} ${x},${y + hh} ${x},${r2(y + hh - h)} ${x - hw},${r2(y - h)}`;
  const right = `${x + hw},${y} ${x},${y + hh} ${x},${r2(y + hh - h)} ${x + hw},${r2(y - h)}`;
  const top = `${x},${r2(y - h - hh)} ${x + hw},${r2(y - h)} ${x},${r2(y - h + hh)} ${x - hw},${r2(y - h)}`;
  return (
    <g>
      {soft ? null : <polygon points={`${x - hw},${y} ${x},${y + hh} ${x + hw},${y} ${x + hw},${r2(y - h)} ${x},${r2(y - h - hh)} ${x - hw},${r2(y - h)}`} transform="translate(2.5 4)" fill="#1d1b18" opacity="0.15" />}
      <polygon points={left} fill={c.left} stroke={edge} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={right} fill={c.right} stroke={edge} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={top} fill={c.top} stroke={edge} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
}

// Layout (800 x 510). Left column: VMs. Right column: containers.
const VM_X = 175;
const CT_X = 625;
const HW = { base: 410, h: 26, hw: 165, hh: 30 };
const SURFACE = HW.base - HW.h; // 384: where the first layer stands
const LAYER_H = 26;
const SPACING = 42;
const APP_HW = 19;
const APP_HH = 9.5;
const APP_H_VM = 16;
const APP_H_CT = 20;
const GUEST_H = 22;
const BAR_BASE = 452;
const BAR_SCALE = 0.0215; // px per MB
const BAR_VM_X = 385;
const BAR_CT_X = 415;

const WARN = "#c0392b";
const RING = "#7a6fb0";
const CAP = "#d0683a";

function appX(cx: number, i: number, n: number): number {
  return r2(cx + (i - (n - 1) / 2) * SPACING);
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** Stacked memory bar: the segments are the example sizes of the rules. */
function Bar({ x, parts }: { x: number; parts: readonly { mb: number; tone: BoxTone }[] }) {
  let cur = BAR_BASE;
  return (
    <g>
      {parts.map((p, i) => {
        const h = r2(p.mb * BAR_SCALE);
        const base = cur;
        cur = r2(cur - h);
        return <Box key={i} x={x} y={base} hw={9} hh={4.5} h={h} tone={p.tone} sw={1} soft />;
      })}
    </g>
  );
}

/** The same apps stacked as VMs (left) and as containers (right), with a slider for the number of apps. */
export function VmContainersStage({ step, reduced, onLive }: StageProps) {
  const [apps, setApps] = useState(DEFAULT_APPS);
  const n = apps;
  const label = useBn("The same apps stacked as VMs and as containers", "একই অ্যাপ VM হিসেবে আর কনটেইনার হিসেবে সাজানো");
  const group = useBn("Number of apps", "অ্যাপের সংখ্যা");
  const sliderLabel = useBn("Number of apps", "অ্যাপের সংখ্যা");

  const hyper = hasHypervisor(step);
  const guests = hasGuestOs(step);
  const shared = hasSharedKernel(step);
  const flaw = hasFlaw(step);

  const move = reduced ? undefined : "transform 400ms ease";
  const vmLift = guests ? LAYER_H + GUEST_H : hyper ? LAYER_H : 0;
  const ctLift = shared ? LAYER_H * 2 : 0;
  const vmAppBase = SURFACE - vmLift;
  const ctAppBase = SURFACE - ctLift;
  const vmTop = r2(vmAppBase - APP_H_VM - APP_HH);
  const ctTop = r2(ctAppBase - APP_H_CT - APP_HH);

  const vmCount = guests
    ? { en: `${n} ${plural(n, "app", "apps")} · ${vmKernels(n)} ${plural(vmKernels(n), "kernel", "kernels")}`, bn: `${n} অ্যাপ · ${vmKernels(n)} কার্নেল` }
    : { en: `${n} ${plural(n, "app", "apps")}`, bn: `${n} অ্যাপ` };
  const ctCount = shared
    ? { en: `${n} ${plural(n, "app", "apps")} · ${CONTAINER_KERNELS} kernel`, bn: `${n} অ্যাপ · ${CONTAINER_KERNELS} কার্নেল` }
    : { en: `${n} ${plural(n, "app", "apps")}`, bn: `${n} অ্যাপ` };

  const vmNote = flaw
    ? { en: "flaw stays in 1 guest", bn: "ত্রুটি ১টি গেস্টে" }
    : hyper && !guests
      ? { en: "hardware-level isolation", bn: "হার্ডওয়্যার-লেভেল আইসোলেশন" }
      : null;
  const ctNote = flaw
    ? { en: `flaw reaches all ${containerBlast(n)}`, bn: `ত্রুটি পৌঁছায় সব ${containerBlast(n)}-এ` }
    : hasCgroups(step) && !hasImage(step)
      ? { en: "cgroups: a ceiling each", bn: "cgroups: প্রত্যেকের সীমা" }
      : hasNamespaces(step) && !hasImage(step)
        ? { en: "namespaces: own view", bn: "নেমস্পেস: নিজস্ব দৃশ্য" }
        : null;

  const imageFrom: readonly [number, number] = [CT_X, 146];
  const imageTo: readonly [number, number] = [CT_X, r2(ctTop - 56)];
  const imagePath = linkPath(imageFrom, imageTo, 0);

  const vmBar = Array.from({ length: n }).flatMap(() => [
    { mb: GUEST_OS_MB, tone: "violet" as const },
    { mb: APP_MB, tone: "yellow" as const },
  ]);
  const ctBar = [{ mb: HOST_OS_MB, tone: flaw ? ("red" as const) : ("violet" as const) }, ...Array.from({ length: n }).map(() => ({ mb: APP_MB, tone: "yellow" as const }))];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={VM_X} y={410} w={170} />
        <Tile x={CT_X} y={410} w={170} />
        {hasImage(step) ? <Tile x={CT_X} y={118} w={52} /> : null}

        <Pill x={VM_X} y={34} en="Virtual machines" bn="ভার্চুয়াল মেশিন" tone="paper" />
        <Pill x={CT_X} y={34} en="Containers" bn="কনটেইনার" tone="green" />

        {/* VM column */}
        <Box x={VM_X} y={HW.base} hw={HW.hw} hh={HW.hh} h={HW.h} tone="grey" />
        {hyper ? <Box x={VM_X} y={SURFACE} hw={150} hh={27} h={LAYER_H} tone="green" /> : null}
        {Array.from({ length: n }).map((_, i) => {
          const x = appX(VM_X, i, n);
          const bad = flaw && i === 0;
          return (
            <g key={`vm-${i}`}>
              {guests ? <Box x={x} y={SURFACE - LAYER_H} hw={APP_HW} hh={APP_HH} h={GUEST_H} tone={bad ? "red" : "violet"} /> : null}
              <g style={{ transform: `translateY(${-vmLift}px)`, transition: move }}>
                <Box x={x} y={SURFACE} hw={APP_HW} hh={APP_HH} h={APP_H_VM} tone="yellow" edge={bad ? WARN : "#46413b"} sw={bad ? 3 : 1.8} />
              </g>
              {bad ? (
                <g>
                  <circle cx={x} cy={r2(vmTop - 14)} r={8} fill="#fffaf2" stroke={WARN} strokeWidth={2.5} />
                  <path d={`M${x} ${r2(vmTop - 18)}V${r2(vmTop - 13)}M${x} ${r2(vmTop - 10)}V${r2(vmTop - 9.5)}`} stroke={WARN} strokeWidth={2.5} strokeLinecap="round" fill="none" />
                </g>
              ) : null}
            </g>
          );
        })}

        {/* Container column */}
        <Box x={CT_X} y={HW.base} hw={HW.hw} hh={HW.hh} h={HW.h} tone="grey" />
        {shared ? <Box x={CT_X} y={SURFACE} hw={150} hh={27} h={LAYER_H} tone={flaw ? "red" : "violet"} /> : null}
        {shared ? <Box x={CT_X} y={SURFACE - LAYER_H} hw={135} hh={24} h={LAYER_H} tone="green" /> : null}
        {Array.from({ length: n }).map((_, i) => {
          const x = appX(CT_X, i, n);
          return (
            <g key={`ct-${i}`}>
              <g style={{ transform: `translateY(${-ctLift}px)`, transition: move }}>
                <Box x={x} y={SURFACE} hw={APP_HW} hh={APP_HH} h={APP_H_CT} tone="yellow" edge={flaw ? WARN : "#46413b"} sw={flaw ? 3 : 1.8} />
              </g>
              {shared && hasNamespaces(step) ? <rect x={x - 20.5} y={r2(ctTop - 4)} width={41} height={r2(APP_H_CT + APP_HH * 2 + 12)} rx={7} fill="none" stroke={RING} strokeWidth={2} strokeDasharray="4 3" /> : null}
              {shared && hasCgroups(step) && !flaw ? <path d={`M${x - 14} ${r2(ctTop - 13)}H${x + 14}M${x - 14} ${r2(ctTop - 17)}V${r2(ctTop - 9)}M${x + 14} ${r2(ctTop - 17)}V${r2(ctTop - 9)}`} stroke={CAP} strokeWidth={2.2} strokeLinecap="round" fill="none" /> : null}
              {flaw ? (
                <g>
                  <circle cx={x} cy={r2(ctTop - 14)} r={8} fill="#fffaf2" stroke={WARN} strokeWidth={2.5} />
                  <path d={`M${x} ${r2(ctTop - 18)}V${r2(ctTop - 13)}M${x} ${r2(ctTop - 10)}V${r2(ctTop - 9.5)}`} stroke={WARN} strokeWidth={2.5} strokeLinecap="round" fill="none" />
                </g>
              ) : null}
            </g>
          );
        })}

        {/* Image feeding the containers */}
        {hasImage(step) ? (
          <g>
            <IsoCube x={CT_X} y={100} w={34} tone="blue" icon="download" lines={[<SvgT key="i" en="Image" bn="ইমেজ" />]} />
            <Link id="vmc-image-link" from={imageFrom} to={imageTo} state="response" bend={0} />
            {!reduced ? <Traveller path={imagePath} colour="#4f9a58" /> : null}
            <Pill className="dts-hop" x={CT_X + 76} y={r2((imageFrom[1] + imageTo[1]) / 2)} en="same image" bn="একই ইমেজ" />
          </g>
        ) : null}

        {/* Layer names, on the front tip of each slab */}
        <Pill x={VM_X} y={HW.base + HW.hh} en="Hardware" bn="হার্ডওয়্যার" />
        <Pill x={CT_X} y={HW.base + HW.hh} en="Hardware" bn="হার্ডওয়্যার" />
        {hyper ? <Pill x={VM_X} y={SURFACE + 27} en="Hypervisor" bn="হাইপারভাইজার" tone="green" /> : null}
        {shared ? <Pill x={CT_X} y={SURFACE + 27} en="Host OS · kernel" bn="হোস্ট OS · কার্নেল" /> : null}
        {shared ? <Pill x={CT_X} y={SURFACE - LAYER_H + 24} en="Container runtime" bn="কনটেইনার রানটাইম" tone="green" /> : null}

        {/* Counts and notes */}
        <Pill className="dts-hop" x={VM_X} y={r2(vmTop - 38)} en={vmCount.en} bn={vmCount.bn} />
        <Pill className="dts-hop" x={CT_X} y={r2(ctTop - 38)} en={ctCount.en} bn={ctCount.bn} tone="green" />
        {vmNote ? <Pill className="dts-hop" x={VM_X} y={200} en={vmNote.en} bn={vmNote.bn} /> : null}
        {ctNote ? <Pill className="dts-hop" x={CT_X} y={200} en={ctNote.en} bn={ctNote.bn} tone={flaw ? "paper" : "green"} /> : null}

        {/* Memory bars */}
        {guests ? (
          <g>
            <Bar x={BAR_VM_X} parts={vmBar} />
            <Pill x={340} y={484} en={`mem ${gb(vmMemoryMb(n))} GB`} bn={`মেমরি ${gb(vmMemoryMb(n))} GB`} />
          </g>
        ) : null}
        {shared ? (
          <g>
            <Bar x={BAR_CT_X} parts={ctBar} />
            <Pill x={460} y={484} en={`mem ${gb(containerMemoryMb(n))} GB`} bn={`মেমরি ${gb(containerMemoryMb(n))} GB`} tone="green" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span>
            <T en="Apps" bn="অ্যাপ" /> · {n}
          </span>
          <input
            type="range"
            min={MIN_APPS}
            max={MAX_APPS}
            step={1}
            value={n}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampApps(Number(e.target.value));
              setApps(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
