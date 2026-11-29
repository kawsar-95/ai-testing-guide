"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_STOPPED_HOURS,
  EBS_GB,
  MAX_STOPPED_HOURS,
  clampHours,
  computeBilled,
  computeCents,
  ebsCents,
  formatCents,
  isHibernating,
  peakCents,
  runningHours,
  stateAt,
  volumeBilled,
  volumeExists,
  volumeHours,
  volumeKept,
} from "@/lib/visuals/aws-compute-storage";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const INSTANCE = { x: 175, y: 250, w: 62 };
const VOLUME = { x: 435, y: 335, w: 58 };
const METER = { x: 590, w: 180, h: 22, centre: 680 };

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(from: { x: number; y: number; w: number }, to: { x: number; y: number }): readonly [number, number] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = from.w + 10;
  return [from.x + (dx / len) * r, from.y + (dy / len) * r];
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

/** One flat meter: a track with a hard shadow, a bar, and the cost under it. */
function Meter({ y, icon, label, cents, peak, billed, text }: { y: number; icon: "clock" | "db"; label: { en: string; bn: string }; cents: number; peak: number; billed: boolean; text: string }) {
  const fill = round2((METER.w * cents) / peak);
  const status = billed ? { en: "billing", bn: "বিল চলছে" } : { en: "not billed", bn: "বিল নেই" };
  return (
    <g>
      <Pill x={METER.centre} y={y} en={label.en} bn={label.bn} />
      <Glyph name={icon} x={METER.x - 20} y={y + 31} size={18} />
      <rect x={METER.x + 2} y={y + 22 + 3} width={METER.w} height={METER.h} rx={11} fill="#1d1b18" />
      <rect x={METER.x} y={y + 22} width={METER.w} height={METER.h} rx={11} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
      {fill > 0 ? <rect x={METER.x + 2} y={y + 24} width={Math.max(fill - 4, 4)} height={METER.h - 4} rx={9} fill={billed ? "#d0683a" : "#c6bbac"} /> : null}
      <text x={METER.centre} y={y + 72} textAnchor="middle" fontSize={14} fontWeight={800} fill="#1d1b18">
        {text}
      </text>
      <Pill className="dts-hop" x={METER.centre} y={y + 100} en={status.en} bn={status.bn} tone={billed ? "paper" : "green"} />
    </g>
  );
}

/** An EC2 instance and its EBS volume, with a compute meter and a disk meter, and a slider for the hours stopped. */
export function AwsComputeStorageStage({ step, reduced, onLive }: StageProps) {
  const [hours, setHours] = useState(DEFAULT_STOPPED_HOURS);
  const state = stateAt(step);
  const hibernating = isHibernating(step);
  const exists = volumeExists(step);
  const kept = volumeKept(step);
  const gone = state === "terminated";
  const attached = exists && !gone;
  const peak = peakCents(hours);
  const compute = computeCents(step);
  const disk = ebsCents(step, hours);
  const computeBill = computeBilled(step);
  const diskBill = volumeBilled(step);

  const label = useBn("An EC2 instance with an EBS volume, a compute meter and a disk meter", "একটা EC2 ইনস্ট্যান্স, EBS volume, কম্পিউট মিটার ও ডিস্ক মিটার");
  const group = useBn("Hours stopped", "বন্ধ থাকার ঘণ্টা");
  const sliderLabel = useBn("Hours stopped (slider)", "বন্ধ থাকার ঘণ্টা (স্লাইডার)");

  const a = anchor(INSTANCE, VOLUME);
  const b = anchor(VOLUME, INSTANCE);
  const forward = linkPath(a, b);
  const mid: readonly [number, number] = [round2((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09), round2((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
  const linkState = !attached ? "skipped" : hibernating ? "request" : "idle";

  const stateNote = hibernating ? { en: "stopping · hibernate", bn: "stopping · হাইবারনেট" } : { en: state, bn: state };
  const volumeNote = !exists ? { en: "deleted", bn: "মুছে গেছে" } : kept ? { en: "kept volume", bn: "রাখা ভলিউম" } : { en: "root volume", bn: "রুট ভলিউম" };
  const linkNote = hibernating ? { en: "RAM → disk", bn: "RAM → ডিস্ক" } : { en: "attached", bn: "যুক্ত" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={INSTANCE.x} y={INSTANCE.y + INSTANCE.w * 0.75} w={INSTANCE.w * 1.55} active={state === "running"} />
        <Tile x={VOLUME.x} y={VOLUME.y + VOLUME.w * 0.75} w={VOLUME.w * 1.55} active={exists && step >= 3} />

        <Link id="aws-cs-link" from={a} to={b} state={linkState} />
        {!reduced && hibernating ? <Traveller path={forward} colour="#d0683a" /> : null}
        {attached ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={linkNote.en} bn={linkNote.bn} /> : null}

        <IsoCube x={INSTANCE.x} y={INSTANCE.y} w={INSTANCE.w} tone="yellow" icon="server" active={state === "running"} dim={state === "stopped" || gone} lines={[<SvgT key="a" en="EC2" bn="EC2" />, <SvgT key="b" en="instance" bn="ইনস্ট্যান্স" />]} />
        <Pill className="dts-hop" x={INSTANCE.x} y={INSTANCE.y - INSTANCE.w * 1.155 - 18} en={stateNote.en} bn={stateNote.bn} tone={computeBill ? "paper" : "green"} />

        <IsoCube x={VOLUME.x} y={VOLUME.y} w={VOLUME.w} tone="blue" icon="db" active={exists && step >= 3} dim={!exists} lines={[<SvgT key="a" en="EBS" bn="EBS" />, <SvgT key="b" en={`${EBS_GB} GB`} bn={`${EBS_GB} GB`} />]} />
        <Pill className="dts-hop" x={VOLUME.x} y={VOLUME.y - VOLUME.w * 1.155 - 18} en={volumeNote.en} bn={volumeNote.bn} tone={exists ? "paper" : "green"} />

        <Meter y={115} icon="clock" label={{ en: "Compute", bn: "কম্পিউট" }} cents={compute} peak={peak} billed={computeBill} text={`${formatCents(compute)} · ${runningHours(step)} h`} />
        <Meter y={265} icon="db" label={{ en: "Disk", bn: "ডিস্ক" }} cents={disk} peak={peak} billed={diskBill} text={`${formatCents(disk)} · ${volumeHours(step, hours)} h`} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label>
          <T en="Hours stopped" bn="বন্ধ থাকার ঘণ্টা" /> <span>{hours} h</span>{" "}
          <input
            type="range"
            min={0}
            max={MAX_STOPPED_HOURS}
            step={10}
            value={hours}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampHours(Number(e.target.value));
              setHours(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
