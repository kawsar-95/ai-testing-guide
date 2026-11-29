"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BUILD_STAGE_MB, FINAL_MB, LAYERS, changedIndex, editFor, orderFor, secondsAt, showsEdit, statusesAt, type Edit, type Status } from "@/lib/visuals/docker-images-compose";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const STACK_X = 360;
const BASE_Y = 392;
const GAP = 72;
const HW = 120;
const HH = 34;
const TH = 20;
const CUBE = { x: 700, y: 250, w: 60 };
const round2 = (n: number) => Math.round(n * 100) / 100;

const SLAB_COLOURS: Record<Status, { top: string; left: string; right: string }> = {
  run: { top: "#f6c4a8", left: "#e49a74", right: "#d0683a" },
  cached: { top: "#cfe3b2", left: "#a9d08a", right: "#8cbf6a" },
  stale: { top: "#fff1c4", left: "#f0c460", right: "#e0b04a" },
};

/** One Dockerfile layer as a flat slab, with its status written on the top face. */
function Slab({ y, status, secs, active }: { y: number; status: Status; secs: number; active: boolean }) {
  const c = SLAB_COLOURS[status];
  const x = STACK_X;
  const top = `${x},${y - HH} ${x + HW},${y} ${x},${y + HH} ${x - HW},${y}`;
  const left = `${x - HW},${y} ${x},${y + HH} ${x},${y + HH + TH} ${x - HW},${y + TH}`;
  const right = `${x},${y + HH} ${x + HW},${y} ${x + HW},${y + TH} ${x},${y + HH + TH}`;
  const stroke = "#46413b";
  const sw = active ? 3.2 : 2.2;
  const en = status === "run" ? `ran · ${secs} s` : status === "cached" ? "cached · 0 s" : "stale";
  const bn = status === "run" ? `চলেছে · ${secs} s` : status === "cached" ? "ক্যাশ · 0 s" : "পুরনো";
  return (
    <g>
      <polygon points={top} transform="translate(3 5)" fill="#1d1b18" opacity="0.18" />
      <polygon points={left} fill={c.left} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={right} fill={c.right} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={top} fill={c.top} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={status === "stale" ? "6 4" : undefined} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** The layers of a Dockerfile, rebuilt or taken from the cache when one file is edited. */
export function DockerImagesComposeStage({ step, reduced, onLive }: StageProps) {
  const [edit, setEdit] = useState<Edit>("source");
  const order = orderFor(step);
  const layers = LAYERS[order];
  const statuses = statusesAt(step, edit);
  const seconds = secondsAt(step, edit);
  const changed = changedIndex(order, edit);
  const editing = showsEdit(step);
  const multi = step >= 6;
  const layerY = (i: number) => BASE_Y - i * GAP;

  const label = useBn("Dockerfile layers, rebuilt or cached after an edit", "এডিটের পরে Dockerfile-এর লেয়ার, আবার তৈরি বা ক্যাশে");
  const editGroup = useBn("Edited file", "বদলানো ফাইল");
  const appLabel = useBn("Edit app.py", "app.py বদলান");
  const reqLabel = useBn("Edit requirements.txt", "requirements.txt বদলান");
  const fileLines = edit === "source" ? [{ en: "app.py", bn: "app.py" }] : [{ en: "requirements", bn: "requirements" }, { en: ".txt", bn: ".txt" }];

  const cubeFrom: readonly [number, number] = [CUBE.x - CUBE.w - 6, CUBE.y];
  const editTo: readonly [number, number] = [STACK_X + HW + 8, layerY(changed)];
  const multiFrom: readonly [number, number] = [STACK_X + HW + 10, layerY(2)];
  const multiTo: readonly [number, number] = [CUBE.x - CUBE.w - 6, CUBE.y + 2];
  const from = multi ? multiFrom : cubeFrom;
  const to = multi ? multiTo : editTo;
  const mid: readonly [number, number] = (() => {
    const cx = (from[0] + to[0]) / 2 - (to[1] - from[1]) * 0.18;
    const cy = (from[1] + to[1]) / 2 + (to[0] - from[0]) * 0.18;
    return [round2(0.25 * from[0] + 0.5 * cx + 0.25 * to[0]), round2(0.25 * from[1] + 0.5 * cy + 0.25 * to[1])];
  })();
  const path = linkPath(from, to);
  const linkState = multi ? "response" : "request";
  const showLink = editing || multi;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={STACK_X} y={BASE_Y + 20} w={150} active={step === 0 || step === 4} />
        {showLink || multi ? <Tile x={CUBE.x} y={CUBE.y + CUBE.w * 0.75} w={CUBE.w * 1.55} active={editing} /> : null}

        <Pill x={105} y={36} en={order === "good" ? "Order: packages first" : "Order: source first"} bn={order === "good" ? "ক্রম: প্যাকেজ আগে" : "ক্রম: সোর্স আগে"} tone={order === "good" ? "green" : "paper"} />
        {multi ? <Pill className="dts-hop" x={STACK_X} y={36} en={`build stage · ${BUILD_STAGE_MB} MB`} bn={`বিল্ড স্টেজ · ${BUILD_STAGE_MB} MB`} /> : null}

        {layers.map((l, i) => (
          <g key={`${order}-${l.id}`}>
            <Slab y={layerY(i)} status={statuses[i] ?? "cached"} secs={l.secs} active={editing && i === changed} />
            <Pill x={128} y={layerY(i) + 4} en={l.instr} bn={l.instr} />
          </g>
        ))}

        {showLink ? (
          <g>
            <Link id="dic-link" from={from} to={to} state={linkState} />
            {!reduced ? <Traveller path={path} colour={multi ? "#4f9a58" : "#d0683a"} /> : null}
            <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={multi ? "artifacts only" : "input changed"} bn={multi ? "শুধু artifact" : "ইনপুট বদলেছে"} />
          </g>
        ) : null}

        {multi ? (
          <g>
            <IsoCube x={CUBE.x} y={CUBE.y} w={CUBE.w} tone="green" icon="download" lines={[<SvgT key="a" en="Final" bn="ফাইনাল" />, <SvgT key="b" en="image" bn="ইমেজ" />]} active />
            <Pill className="dts-hop" x={CUBE.x} y={CUBE.y + CUBE.w * 1.155 + 30} en={`${FINAL_MB} MB`} bn={`${FINAL_MB} MB`} tone="green" />
          </g>
        ) : editing ? (
          <IsoCube x={CUBE.x} y={CUBE.y} w={CUBE.w} tone="violet" icon="steps" lines={fileLines.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} active />
        ) : null}

        <g>
          <rect x="623" y="29" width="160" height="76" rx="14" fill="#1d1b18" />
          <rect x="620" y="26" width="160" height="76" rx="14" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
          <text x="700" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#46413b">
            <SvgT en="Build time" bn="বিল্ডের সময়" />
          </text>
          <Glyph name="clock" x={648} y={76} size={22} />
          <text x="708" y="86" textAnchor="middle" fontSize="28" fontWeight="800" fill={statuses.includes("run") ? "#d0683a" : "#4f9a58"}>
            {seconds} s
          </text>
        </g>
      </svg>
      <div className="dts-controls" role="group" aria-label={editGroup}>
        <button type="button" className="btn btn-outline" aria-pressed={edit === "source"} aria-label={appLabel} onClick={() => { setEdit("source"); onLive(editFor("source")); }}>
          <T en="Edit app.py" bn="app.py বদলান" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={edit === "deps"} aria-label={reqLabel} onClick={() => { setEdit("deps"); onLive(editFor("deps")); }}>
          <T en="Edit requirements.txt" bn="requirements.txt বদলান" />
        </button>
      </div>
    </div>
  );
}
