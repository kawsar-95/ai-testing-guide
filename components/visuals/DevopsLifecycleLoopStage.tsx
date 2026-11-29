"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BAD_COMMIT,
  COMMITS_PER_WEEK,
  DEFAULT_BATCH,
  MAX_BATCH,
  MIN_BATCH,
  activeNode,
  clampBatch,
  groupOf,
  isSuspect,
  linksUsed,
  suspects,
  travelLink,
} from "@/lib/visuals/devops-lifecycle-loop";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; tone: Tone; icon: IconName; face: { en: string; bn: string } };

const W = 52;
const NODE_PLACE: readonly Place[] = [
  { x: 150, y: 250, tone: "violet", icon: "steps", face: { en: "Plan", bn: "প্ল্যান" } },
  { x: 400, y: 115, tone: "blue", icon: "change", face: { en: "Develop", bn: "ডেভেলপ" } },
  { x: 650, y: 250, tone: "yellow", icon: "tick", face: { en: "Deliver", bn: "ডেলিভার" } },
  { x: 400, y: 385, tone: "green", icon: "server", face: { en: "Operate", bn: "অপারেট" } },
];
const LINK_NAME: readonly { en: string; bn: string }[] = [
  { en: "change", bn: "change" },
  { en: "merge", bn: "merge" },
  { en: "release", bn: "রিলিজ" },
  { en: "insight", bn: "ইনসাইট" },
];
const BEND = 0.12;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(from: Place, toward: Place): readonly [number, number] {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = W + 10;
  return [round2(from.x + (dx / len) * r), round2(from.y + (dy / len) * r)];
}

/** The four links of the ring, with the point in the middle of each curve (for its pill). */
const RING = NODE_PLACE.map((from, i) => {
  const to = NODE_PLACE[(i + 1) % 4] as Place;
  const a = anchor(from, to);
  const b = anchor(to, from);
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * BEND;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * BEND;
  const mid: readonly [number, number] = [round2(0.25 * a[0] + 0.5 * cx + 0.25 * b[0]), round2(0.25 * a[1] + 0.5 * cy + 0.25 * b[1])];
  return { a, b, mid, path: linkPath(a, b, BEND) };
});

const CELL = 12;
const GAP = 3;
const COLS = 10;
const GRID_X = 400 - (COLS * CELL + (COLS - 1) * GAP) / 2;
const GRID_Y = 234;

type Note = { node: number; en: string; bn: string; green?: boolean };

/** What the active phase says at this step. */
function noteFor(step: number, batch: number): Note | null {
  const s = suspects(batch);
  switch (step) {
    case 0:
      return { node: 0, en: "plan the change", bn: "change-এর পরিকল্পনা" };
    case 1:
      return { node: 1, en: "merged to one repo", bn: "এক repo-তে merge" };
    case 2:
      return { node: 2, en: "built · tested", bn: "build · test হলো" };
    case 3:
      return { node: 3, en: "live in production", bn: "production-এ চালু" };
    case 4:
      return { node: 0, en: "insight arrives", bn: "insight এসেছে" };
    case 5:
      return { node: 1, en: "waits for the batch", bn: "ব্যাচ ভরার অপেক্ষা" };
    default:
      return { node: 3, en: `failed · ${s} to check`, bn: `ব্যর্থ · ${s}টা দেখুন`, green: s === 1 };
  }
}

/** The loop of one change, with a slider for the batch size (commits per deploy). */
export function DevopsLifecycleLoopStage({ step, reduced, onLive }: StageProps) {
  const [batch, setBatch] = useState(DEFAULT_BATCH);
  const active = activeNode(step);
  const used = linksUsed(step);
  const travel = travelLink(step);
  const failing = step >= 6;
  const filled = step >= 1;
  const note = noteFor(step, batch);

  const label = useBn(
    `DevOps loop: plan, develop, deliver, operate. ${batch} commits per deploy.`,
    `DevOps লুপ: plan, develop, deliver, operate। প্রতি deploy-এ ${batch}টা commit।`,
  );
  const sliderGroup = useBn("Change size", "change-এর আকার");
  const sliderLabel = useBn("Commits per deploy", "প্রতি deploy-এ commit");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {NODE_PLACE.map((p, i) => (
          <Tile key={i} x={p.x} y={p.y + W * 0.75} w={W * 1.55} active={i === active} />
        ))}

        {RING.map((r, i) => {
          const isInsight = i === 3;
          const isUsed = i < used;
          const state = !isUsed ? "idle" : isInsight ? "response" : "request";
          return (
            <g key={i}>
              <Link id={`devops-link-${i}`} from={r.a} to={r.b} state={state} bend={BEND} />
              {!reduced && travel === i ? <Traveller path={r.path} colour={isInsight ? "#4f9a58" : "#d0683a"} /> : null}
              {isUsed ? <Pill className="dts-hop" x={r.mid[0]} y={r.mid[1]} en={LINK_NAME[i]?.en ?? ""} bn={LINK_NAME[i]?.bn ?? ""} tone={isInsight ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        {NODE_PLACE.map((p, i) => (
          <IsoCube
            key={i}
            x={p.x}
            y={p.y}
            w={W}
            tone={p.tone}
            icon={p.icon}
            active={i === active}
            dim={step === 0 && i !== 0}
            lines={[<SvgT key="f" en={p.face.en} bn={p.face.bn} />]}
          />
        ))}
        {note ? (
          <Pill
            className="dts-hop"
            x={NODE_PLACE[note.node]?.x ?? 0}
            y={note.node === 1 ? (NODE_PLACE[1]?.y ?? 0) - W * 1.155 - 18 : (NODE_PLACE[note.node]?.y ?? 0) + (note.node === 3 ? W * 1.155 + 22 : W * 1.155 + 30)}
            en={note.en}
            bn={note.bn}
            tone={note.node === 3 && failing && !note.green ? "paper" : "green"}
          />
        ) : null}

        {/* The week's commits, grouped by deployment, in the middle of the ring. */}
        <text x={400} y={222} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en={`${COMMITS_PER_WEEK} commits a week (example)`} bn={`সপ্তাহে ${COMMITS_PER_WEEK}টা commit (নমুনা)`} />
        </text>
        {Array.from({ length: COMMITS_PER_WEEK }, (_, i) => {
          const x = GRID_X + (i % COLS) * (CELL + GAP);
          const y = GRID_Y + Math.floor(i / COLS) * (CELL + GAP);
          const group = groupOf(i, batch);
          const bad = failing && i === BAD_COMMIT;
          const suspect = failing && isSuspect(i, batch);
          const fill = !filled ? "none" : bad ? "#d0683a" : group % 2 === 0 ? "#f0c460" : "#9dbde4";
          return (
            <g key={i} opacity={failing && !suspect ? 0.35 : 1}>
              <rect x={x} y={y} width={CELL} height={CELL} rx={2.5} fill={fill} stroke={suspect ? "#d0683a" : filled ? "#46413b" : "#c6bbac"} strokeWidth={suspect ? 2.2 : 1.2} strokeDasharray={filled ? undefined : "3 3"} />
              {bad ? (
                <text x={x + CELL / 2} y={y + 9.5} textAnchor="middle" fontSize="10" fontWeight="800" fill="#fffaf2">
                  ✗
                </text>
              ) : null}
            </g>
          );
        })}
        <Pill className="dts-hop" x={400} y={298} en={`${batch} per deploy`} bn={`প্রতি deploy-এ ${batch}টা`} tone={failing ? "paper" : "green"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={sliderGroup}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span>
            <T en="Commits per deploy" bn="প্রতি deploy-এ commit" /> · {batch}
          </span>
          <input
            type="range"
            min={MIN_BATCH}
            max={MAX_BATCH}
            step={1}
            value={batch}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampBatch(Number(e.target.value));
              setBatch(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
